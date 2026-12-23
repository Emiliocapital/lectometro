import SwiftUI
import WidgetKit

#if os(iOS)
private let deLibro: [WidgetFamily] = [.systemSmall, .systemMedium, .systemLarge, .accessoryCircular, .accessoryRectangular], deHoy: [WidgetFamily] = [.systemSmall, .systemMedium, .accessoryCircular, .accessoryInline]
#else
private let deLibro: [WidgetFamily] = [.systemSmall, .systemMedium, .systemLarge], deHoy: [WidgetFamily] = [.systemSmall, .systemMedium]
#endif

struct Avance: Widget {
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: "avance", intent: ElegirLibro.self, provider: ProveedorLibro()) { VistaAvance(e: $0).containerBackground(for: .widget) { FondoTarjeta() } }
            .configurationDisplayName("Avance del libro").description("Tu libro, tu página y cuánto llevas.").supportedFamilies(deLibro)
    }
}
struct Revela: Widget {
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: "revela", intent: ElegirLibro.self, provider: ProveedorLibro()) { VistaRevela(e: $0).containerBackground(for: .widget) { Color.papel } }
            .configurationDisplayName("Portada que se revela").description("La portada aparece conforme lees.").supportedFamilies([.systemSmall, .systemLarge]).contentMarginsDisabled()
    }
}
struct Hoy: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "hoy", provider: Proveedor()) { VistaHoy(e: $0).containerBackground(for: .widget) { Color.papel } }
            .configurationDisplayName("Hoy y tu racha").description("Minutos de hoy, tu meta y tus días seguidos.").supportedFamilies(deHoy)
    }
}
struct Mes: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "mes", provider: Proveedor()) { VistaMes(e: $0).containerBackground(for: .widget) { Color.papel } }
            .configurationDisplayName("Calendario de lectura").description("Se pinta cada día que lees.").supportedFamilies([.systemSmall, .systemLarge])
    }
}
struct Reto: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "reto", provider: Proveedor()) { VistaReto(e: $0).containerBackground(for: .widget) { Color.papel } }
            .configurationDisplayName("Reto del año").description("Un librero que se llena con cada libro que terminas.").supportedFamilies([.systemMedium])
    }
}
struct Crono: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "crono", provider: Proveedor()) { VistaCrono(e: $0).containerBackground(for: .widget) { Color.papel } }
            .configurationDisplayName("Cronómetro").description("Tu sesión en vivo, o empieza una de 10, 20, 30 o 45 minutos.").supportedFamilies([.systemSmall, .systemMedium])
    }
}
@main
struct Paquete: WidgetBundle { var body: some Widget { Avance(); Revela(); Hoy(); Mes(); Reto(); Crono() } }
