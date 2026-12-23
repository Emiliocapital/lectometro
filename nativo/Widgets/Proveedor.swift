import AppIntents
import SwiftUI
import WidgetKit

struct Entrada: TimelineEntry { var date: Date; var r: Resumen?; var libro: Resumen.Libro?; var portada: Data? }

// MARK: elegir libro («Editar widget»)
struct LibroOpcion: AppEntity {
    static let typeDisplayRepresentation: TypeDisplayRepresentation = "Libro"
    static let defaultQuery = Consulta()
    var id: String
    var titulo: String
    var autor: String
    var displayRepresentation: DisplayRepresentation { .init(title: "\(titulo)", subtitle: "\(autor)") }
    struct Consulta: EntityQuery {
        private func todos() async -> [LibroOpcion] {
            var r = Datos.guardado; if r == nil, case .listo(let x) = await Datos.cargar() { r = x }
            return (r?.libros ?? []).map { .init(id: $0.id, titulo: $0.titulo, autor: $0.autor) }
        }
        func entities(for ids: [String]) async throws -> [LibroOpcion] { await todos().filter { ids.contains($0.id) } }
        func suggestedEntities() async throws -> [LibroOpcion] { await todos() }
    }
}
struct ElegirLibro: WidgetConfigurationIntent {
    static let title: LocalizedStringResource = "Libro del widget"
    static let description = IntentDescription("Elige qué libro mostrar. Si no eliges, sigue al que estés leyendo.")
    @Parameter(title: "Libro") var libro: LibroOpcion?
}

enum Linea {
    static func entrada(_ id: String?, _ fecha: Date = .now) async -> Entrada {
        guard case .listo(let r) = await Datos.cargar() else { return .init(date: fecha) }
        let l = r.libro(id); return .init(date: fecha, r: r, libro: l, portada: l == nil ? nil : await Datos.portada(l!))
    }
    /// Cada media hora, y siempre al cambiar el día
    static func siguiente(_ e: Entrada) -> Date {
        let manana = Calendar.current.startOfDay(for: .now.addingTimeInterval(86400)).addingTimeInterval(30)
        return min(manana, .now.addingTimeInterval(e.r?.activa?.corriendo == true ? 900 : 1800))
    }
    static var muestra: Entrada { .init(date: .now, r: .ejemplo, libro: Resumen.ejemplo.libros[0]) }
}
struct ProveedorLibro: AppIntentTimelineProvider {
    func placeholder(in _: Context) -> Entrada { Linea.muestra }
    func snapshot(for c: ElegirLibro, in x: Context) async -> Entrada { let e = await Linea.entrada(c.libro?.id); return x.isPreview && e.r == nil ? Linea.muestra : e }
    func timeline(for c: ElegirLibro, in _: Context) async -> Timeline<Entrada> { let e = await Linea.entrada(c.libro?.id); return .init(entries: [e], policy: .after(Linea.siguiente(e))) }
}
struct Proveedor: TimelineProvider {
    func placeholder(in _: Context) -> Entrada { Linea.muestra }
    func getSnapshot(in x: Context, completion f: @escaping (Entrada) -> Void) { Task { let e = await Linea.entrada(nil); f(x.isPreview && e.r == nil ? Linea.muestra : e) } }
    func getTimeline(in _: Context, completion f: @escaping (Timeline<Entrada>) -> Void) { Task { let e = await Linea.entrada(nil); f(.init(entries: [e], policy: .after(Linea.siguiente(e)))) } }
}
