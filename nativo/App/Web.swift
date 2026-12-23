import OSLog
import SwiftUI
import WebKit
import WidgetKit
#if os(macOS)
import AppKit
typealias VistaNativa = NSViewRepresentable
#else
import UIKit
typealias VistaNativa = UIViewRepresentable
#endif

/// La app web dentro de una ventana nativa. Al iniciar sesión pide una llave de solo lectura para los widgets.
@MainActor
final class ModeloWeb: NSObject, ObservableObject {
    @Published var error: String?
    let vista: WKWebView
    private var vinculando = false, pendiente: URL?, aviso: Task<Void, Never>?, destinos: [ObjectIdentifier: URL] = [:]
    private var base: URL { Datos.base }

    override init() {
        #if DEBUG
        let a = ProcessInfo.processInfo.arguments
        if let i = a.firstIndex(of: "--base"), a.count > i + 1 { Datos.usarBase(a[i + 1] == "produccion" ? nil : a[i + 1]) }
        #endif
        let c = WKWebViewConfiguration()
        c.applicationNameForUserAgent = "LectometroNativa/1.0"
        #if os(iOS)
        c.allowsInlineMediaPlayback = true
        #endif
        vista = WKWebView(frame: .zero, configuration: c)
        super.init()
        c.userContentController.add(Mensajero(self), name: "lectometro")
        c.websiteDataStore.httpCookieStore.add(self)
        vista.navigationDelegate = self; vista.uiDelegate = self; vista.allowsBackForwardNavigationGestures = true
        #if os(iOS)
        vista.scrollView.contentInsetAdjustmentBehavior = .never; vista.isOpaque = false; vista.backgroundColor = .clear
        #endif
        #if DEBUG
        vista.isInspectable = true
        #endif
        #if DEBUG // pruebas locales: Safari no guarda cookies «Secure» en http://127.0.0.1
        if let i = a.firstIndex(of: "--sesion"), a.count > i + 1, let h = base.host(), let k = HTTPCookie(properties: [.name: "lm_s", .value: a[i + 1], .domain: h, .path: "/", .expires: Date.now.addingTimeInterval(86400)]) {
            c.websiteDataStore.httpCookieStore.setCookie(k) { [vista, base] in vista.load(URLRequest(url: base.appending(path: "/"))) }; return
        }
        #endif
        vista.load(URLRequest(url: base.appending(path: "/")))
    }
    func reintentar() { error = nil; vista.load(URLRequest(url: vista.url ?? base)) }

    /// lectometro://leer?min=20 → /leer?min=20
    func abrir(_ u: URL) {
        guard u.scheme == "lectometro", var c = URLComponents(url: base, resolvingAgainstBaseURL: false) else { return }
        c.path = "/" + ([u.host() ?? ""] + u.pathComponents.filter { $0 != "/" }).filter { !$0.isEmpty }.joined(separator: "/")
        c.query = u.query(); guard let destino = c.url else { return }
        if vista.isLoading || vista.url == nil { pendiente = destino } else { ir(destino) }
    }
    private func ir(_ u: URL) {
        let ruta = u.path() + (u.query().map { "?" + $0 } ?? "")
        vista.callAsyncJavaScript("history.pushState(null, '', ruta); dispatchEvent(new PopStateEvent('popstate')); scrollTo(0, 0);", arguments: ["ruta": ruta], in: nil, in: .page) { _ in }
    }

    /// La sesión manda: si hay cookie se pide llave, si se cierra se olvida
    fileprivate func revisarSesion(cargada: Bool = false) {
        vista.configuration.websiteDataStore.httpCookieStore.getAllCookies { [weak self] cs in
            guard let self else { return }
            let s = cs.first { $0.name == "lm_s" && self.base.host() == $0.domain.trimmingCharacters(in: ["."]) && !$0.value.isEmpty }
            Logger(subsystem: "dev.pages.lectometro", category: "sesion").notice("cargada: \(cargada), sesión: \(s != nil), llave: \(Datos.llave != nil), galletas: \(cs.count)")
            let huella = s.map { String($0.value.suffix(10)) }, previa = UserDefaults.standard.string(forKey: "sesion")
            if s == nil { if cargada, Datos.llave != nil { Datos.olvidar(); UserDefaults.standard.removeObject(forKey: "sesion"); WidgetCenter.shared.reloadAllTimelines() } } // solo con la página cargada: antes las cookies aún no están
            else if Datos.llave == nil || huella != previa { self.vincular(huella) }
            else if cargada { Task { if case .sinSesion = await Datos.cargar() { self.vincular(huella) } } } // la llave guardada ya no sirve
        }
    }
    private func vincular(_ huella: String?) {
        guard !vinculando, !vista.isLoading else { return }; vinculando = true
        #if os(macOS)
        let nombre = "Mac"
        #else
        let nombre = UIDevice.current.userInterfaceIdiom == .pad ? "iPad" : "iPhone"
        #endif
        let js = "const r = await fetch('/api/llaves', { method: 'POST', headers: { 'content-type': 'application/json', 'x-lm': '1' }, body: JSON.stringify({ nombre }) }); return r.ok ? (await r.json()).llave : r.status === 401 ? 'caducada' : null;"
        vista.callAsyncJavaScript(js, arguments: ["nombre": nombre], in: nil, in: .page) { [weak self] r in
            self?.vinculando = false
            guard case .success(let v) = r, let k = v as? String else { return }
            if k == "caducada" { self?.cerrarSesion() } else { Datos.llave = k; UserDefaults.standard.set(huella, forKey: "sesion"); WidgetCenter.shared.reloadAllTimelines() }
        }
    }
    /// El servidor ya no reconoce la sesión: se borra la cookie y los widgets piden entrar de nuevo
    private func cerrarSesion() {
        Datos.olvidar(); UserDefaults.standard.removeObject(forKey: "sesion"); WidgetCenter.shared.reloadAllTimelines()
        let t = vista.configuration.websiteDataStore.httpCookieStore
        t.getAllCookies { cs in cs.filter { $0.name == "lm_s" }.forEach { t.delete($0) } }
    }
    /// La página avisa cuando cambian tus datos; se agrupan los avisos seguidos
    fileprivate func cambio() {
        aviso?.cancel(); aviso = Task { try? await Task.sleep(for: .seconds(1.2)); if !Task.isCancelled { WidgetCenter.shared.reloadAllTimelines() } }
    }
    fileprivate func fuera(_ u: URL) {
        guard ["https", "http", "mailto"].contains(u.scheme ?? "") else { return }
        #if os(macOS)
        NSWorkspace.shared.open(u)
        #else
        UIApplication.shared.open(u)
        #endif
    }
}

/// Evita que la página retenga al modelo
private final class Mensajero: NSObject, WKScriptMessageHandler {
    weak var m: ModeloWeb?; init(_ m: ModeloWeb) { self.m = m }
    func userContentController(_ c: WKUserContentController, didReceive s: WKScriptMessage) { MainActor.assumeIsolated { m?.cambio() } }
}

extension ModeloWeb: WKHTTPCookieStoreObserver {
    nonisolated func cookiesDidChange(in _: WKHTTPCookieStore) { Task { @MainActor in self.revisarSesion() } }
}

extension ModeloWeb: WKNavigationDelegate, WKUIDelegate, WKDownloadDelegate {
    func webView(_ w: WKWebView, didFinish _: WKNavigation!) { error = nil; revisarSesion(cargada: true); if let p = pendiente { pendiente = nil; Task { try? await Task.sleep(for: .seconds(1)); ir(p) } } }
    func webView(_: WKWebView, didFailProvisionalNavigation _: WKNavigation!, withError e: Error) { if (e as NSError).code != NSURLErrorCancelled { error = "Revisa tu internet e intenta de nuevo." } }
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction) async -> WKNavigationActionPolicy {
        if a.shouldPerformDownload { return .download }
        guard let u = a.request.url, a.targetFrame?.isMainFrame ?? true, ["http", "https"].contains(u.scheme ?? "") else { return .allow }
        if u.host() == base.host() { return .allow }
        fuera(u); return .cancel
    }
    func webView(_: WKWebView, createWebViewWith _: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures _: WKWindowFeatures) -> WKWebView? { if let u = a.request.url { fuera(u) }; return nil }
    func webView(_: WKWebView, decideMediaCapturePermissionsFor o: WKSecurityOrigin, initiatedBy _: WKFrameInfo, type: WKMediaCaptureType) async -> WKPermissionDecision { o.host == base.host() && type == .camera ? .grant : .deny }
    #if os(macOS)
    func webView(_: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame _: WKFrameInfo) async -> [URL]? {
        let o = NSOpenPanel(); o.allowsMultipleSelection = p.allowsMultipleSelection; return o.runModal() == .OK ? o.urls : nil
    }
    #endif
    func webView(_: WKWebView, navigationAction _: WKNavigationAction, didBecome d: WKDownload) { d.delegate = self }
    func download(_ d: WKDownload, decideDestinationUsing _: URLResponse, suggestedFilename n: String) async -> URL? {
        #if os(macOS)
        let p = NSSavePanel(); p.nameFieldStringValue = n; guard p.runModal() == .OK, let u = p.url else { return nil }
        try? FileManager.default.removeItem(at: u); return u
        #else
        let u = FileManager.default.temporaryDirectory.appending(path: UUID().uuidString).appending(path: n)
        try? FileManager.default.createDirectory(at: u.deletingLastPathComponent(), withIntermediateDirectories: true); destinos[ObjectIdentifier(d)] = u; return u
        #endif
    }
    func downloadDidFinish(_ d: WKDownload) {
        #if os(iOS)
        guard let u = destinos.removeValue(forKey: ObjectIdentifier(d)), let r = vista.window?.rootViewController else { return }
        let s = UIActivityViewController(activityItems: [u], applicationActivities: nil); s.popoverPresentationController?.sourceView = vista
        s.popoverPresentationController?.sourceRect = CGRect(x: vista.bounds.midX, y: vista.bounds.midY, width: 1, height: 1); r.present(s, animated: true)
        #endif
    }
}

struct VistaWeb: VistaNativa {
    let modelo: ModeloWeb
    #if os(macOS)
    func makeNSView(context _: Context) -> WKWebView { modelo.vista }
    func updateNSView(_: WKWebView, context _: Context) {}
    #else
    func makeUIView(context _: Context) -> WKWebView { modelo.vista }
    func updateUIView(_: WKWebView, context _: Context) {}
    #endif
}
