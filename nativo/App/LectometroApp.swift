import SwiftUI
import WidgetKit

@main
struct LectometroApp: App {
    @StateObject private var web = ModeloWeb()
    @Environment(\.scenePhase) private var fase

    var body: some Scene {
        #if os(macOS)
        Window("Lectómetro", id: "principal") { contenido.frame(minWidth: 420, minHeight: 600) }
            .defaultSize(width: 1180, height: 820)
            .commands {
                CommandGroup(replacing: .newItem) {}
                CommandGroup(after: .toolbar) {
                    Button("Atrás") { web.vista.goBack() }.keyboardShortcut("[")
                    Button("Volver a cargar") { web.vista.reload() }.keyboardShortcut("r")
                }
            }
        #else
        WindowGroup { contenido }
        #endif
    }
    private var contenido: some View {
        VistaWeb(modelo: web)
            .ignoresSafeArea()
            .background(Color(red: 0.945, green: 0.918, blue: 0.875).ignoresSafeArea())
            .overlay { if let e = web.error { SinConexion(mensaje: e) { web.reintentar() } } }
            .onOpenURL { web.abrir($0) }
            .onChange(of: fase) { _, f in if f != .active { WidgetCenter.shared.reloadAllTimelines() } }
    }
}

private struct SinConexion: View {
    let mensaje: String, reintentar: () -> Void
    var body: some View {
        VStack(spacing: 14) {
            Image(systemName: "wifi.slash").font(.largeTitle).foregroundStyle(.secondary)
            Text("Sin conexión").font(.title2.weight(.light))
            Text(mensaje).font(.callout).foregroundStyle(.secondary).multilineTextAlignment(.center)
            Button("Reintentar", action: reintentar).buttonStyle(.borderedProminent)
        }
        .padding(32).frame(maxWidth: .infinity, maxHeight: .infinity).background(.background)
    }
}
