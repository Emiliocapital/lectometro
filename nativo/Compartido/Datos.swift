import Foundation
import ImageIO
import UniformTypeIdentifiers

/// Carpeta que comparten la app y sus widgets: la llave de solo lectura, el último resumen y las portadas
enum Datos {
    static let grupo = Bundle.main.object(forInfoDictionaryKey: "GrupoLectometro") as? String ?? ""
    static let carpeta: URL = {
        let fm = FileManager.default
        #if os(macOS) // en Mac basta una carpeta propia (ver Config/macOS-*.entitlements): no pide permisos ni cuenta de desarrollador
        let casa = getpwuid(getuid()).map { String(cString: $0.pointee.pw_dir) } ?? NSHomeDirectory()
        let u = URL(filePath: casa).appending(path: "Library/Application Support/Lectometro")
        #else
        let u = fm.containerURL(forSecurityApplicationGroupIdentifier: grupo) ?? fm.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appending(path: "Lectometro")
        #endif
        try? fm.createDirectory(at: u, withIntermediateDirectories: true, attributes: [.posixPermissions: 0o700]); return u
    }()
    private static func texto(_ n: String) -> String? { (try? String(contentsOf: carpeta.appending(path: n), encoding: .utf8))?.trimmingCharacters(in: .whitespacesAndNewlines) }
    private static func pon(_ n: String, _ v: String?) {
        let u = carpeta.appending(path: n)
        if let v { try? Data(v.utf8).write(to: u, options: .atomic) } else { try? FileManager.default.removeItem(at: u) }
    }
    static var llave: String? { get { texto("llave") } set { pon("llave", newValue) } }
    static var base: URL {
        #if DEBUG
        if let b = texto("base"), let u = URL(string: b) { return u }
        #endif
        return URL(string: "https://lectometro.pages.dev")!
    }
    #if DEBUG
    static func usarBase(_ s: String?) { pon("base", s) }
    #endif
    static func olvidar() { llave = nil; pon("resumen.json", nil) }

    static var guardado: Resumen? { (try? Data(contentsOf: carpeta.appending(path: "resumen.json"))).flatMap { try? JSONDecoder().decode(Resumen.self, from: $0) } }
    enum Estado { case sinSesion, listo(Resumen) }

    static func cargar() async -> Estado {
        guard let k = llave, !k.isEmpty else { return .sinSesion }
        var c = URLComponents(url: base.appending(path: "api/widget"), resolvingAgainstBaseURL: false)!
        c.queryItems = [.init(name: "zona", value: TimeZone.current.identifier)]
        var r = URLRequest(url: c.url!, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 15)
        r.setValue("Bearer " + k, forHTTPHeaderField: "authorization")
        do {
            let (d, resp) = try await URLSession.shared.data(for: r); let st = (resp as? HTTPURLResponse)?.statusCode ?? 0
            if st == 401 { olvidar(); return .sinSesion }
            if st == 200, let x = try? JSONDecoder().decode(Resumen.self, from: d) { try? d.write(to: carpeta.appending(path: "resumen.json"), options: .atomic); return .listo(x) }
        } catch {}
        return guardado.map { .listo($0) } ?? .sinSesion // sin internet: lo último que se supo
    }

    /// Portada reducida: un widget tiene poca memoria
    static func portada(_ l: Resumen.Libro) async -> Data? {
        guard !l.portada.isEmpty else { return nil }
        let nombre = "portada-" + String(l.portada.unicodeScalars.reduce(UInt64(5381)) { ($0 &* 33) ^ UInt64($1.value) }, radix: 36) + ".jpg", local = carpeta.appending(path: nombre)
        if let d = try? Data(contentsOf: local) { return d }
        let u: URL?
        if l.portada.hasPrefix("https://") { var c = URLComponents(url: base.appending(path: "api/img"), resolvingAgainstBaseURL: false)!; c.queryItems = [.init(name: "u", value: l.portada)]; u = c.url } else { u = URL(string: l.portada, relativeTo: base) }
        guard let u, let (d, resp) = try? await URLSession.shared.data(from: u), (resp as? HTTPURLResponse)?.statusCode == 200, let s = CGImageSourceCreateWithData(d as CFData, nil),
              let i = CGImageSourceCreateThumbnailAtIndex(s, 0, [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceThumbnailMaxPixelSize: 640, kCGImageSourceCreateThumbnailWithTransform: true] as CFDictionary) else { return nil }
        let out = NSMutableData(); guard let dest = CGImageDestinationCreateWithData(out, UTType.jpeg.identifier as CFString, 1, nil) else { return nil }
        CGImageDestinationAddImage(dest, i, [kCGImageDestinationLossyCompressionQuality: 0.85] as CFDictionary); guard CGImageDestinationFinalize(dest) else { return nil }
        try? (out as Data).write(to: local, options: .atomic); return out as Data
    }
}
