import SwiftUI
import WidgetKit
#if os(macOS)
import AppKit
#else
import UIKit
#endif

extension Color {
    init(claro: UInt32, oscuro: UInt32) {
        func c(_ v: UInt32) -> (CGFloat, CGFloat, CGFloat) { (CGFloat(v >> 16 & 255) / 255, CGFloat(v >> 8 & 255) / 255, CGFloat(v & 255) / 255) }
        let (a, b) = (c(claro), c(oscuro))
        #if os(macOS)
        self.init(nsColor: NSColor(name: nil) { $0.bestMatch(from: [.aqua, .darkAqua]) == .darkAqua ? NSColor(red: b.0, green: b.1, blue: b.2, alpha: 1) : NSColor(red: a.0, green: a.1, blue: a.2, alpha: 1) })
        #else
        self.init(uiColor: UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: b.0, green: b.1, blue: b.2, alpha: 1) : UIColor(red: a.0, green: a.1, blue: a.2, alpha: 1) })
        #endif
    }
    static let papel = Color(claro: 0xFAF6F0, oscuro: 0x232933), tinta = Color(claro: 0x2F3846, oscuro: 0xEFECE5), gris = Color(claro: 0x5A6272, oscuro: 0xA3ACBA), linea = Color(claro: 0xE2DACD, oscuro: 0x3B4452)
    static let calido = Color(claro: 0xC98A5B, oscuro: 0xE3B48E), calidoT = Color(claro: 0x95562A, oscuro: 0xE3B48E), bien = Color(claro: 0x5E9075, oscuro: 0x9CC7AE), azul = Color(claro: 0x44617E, oscuro: 0x9FB6CF)
    static let pasteles: [Color] = [Color(claro: 0xF0C4AC, oscuro: 0xB98A70), Color(claro: 0xB9D3C0, oscuro: 0x7FA08B), Color(claro: 0xC4BCE3, oscuro: 0x9189B8), Color(claro: 0xADCBE2, oscuro: 0x7597B2), Color(claro: 0xEBD98E, oscuro: 0xB7A765), Color(claro: 0xE5B4BF, oscuro: 0xB0828D)]
    static func pastel(_ s: String) -> Color { pasteles[Int(s.unicodeScalars.reduce(UInt32(7)) { $0 &* 31 &+ $1.value } % 6)] }
}
func imagen(_ d: Data?) -> Image? {
    guard let d else { return nil }
    #if os(macOS)
    return NSImage(data: d).map { Image(nsImage: $0) }
    #else
    return UIImage(data: d).map { Image(uiImage: $0) }
    #endif
}

struct Etiqueta: View { let t: String; init(_ t: String) { self.t = t }; var body: some View { Text(t.uppercased()).font(.system(size: 10, weight: .bold)).kerning(0.8).foregroundStyle(Color.calidoT).lineLimit(1).widgetAccentable() } }

struct Anillo<C: View>: View {
    let pct: Double; var color: Color = .calido; var grueso: CGFloat = 7; @ViewBuilder var centro: C
    var body: some View {
        ZStack {
            Circle().stroke(Color.linea, lineWidth: grueso)
            Circle().trim(from: 0, to: max(0.001, min(1, pct))).stroke(color, style: .init(lineWidth: grueso, lineCap: .round)).rotationEffect(.degrees(-90)).widgetAccentable()
            centro
        }.padding(grueso / 2)
    }
}

struct Portada: View {
    let libro: Resumen.Libro, datos: Data?
    var body: some View {
        ZStack {
            if let i = imagen(datos) { i.resizable().widgetAccentedRenderingMode(.fullColor).scaledToFill() }
            else { Rectangle().fill(Color.pastel(libro.titulo)).overlay(alignment: .topLeading) { Text(libro.titulo).font(.system(size: 11, weight: .semibold)).foregroundStyle(Color(red: 0.18, green: 0.22, blue: 0.27)).padding(8).lineLimit(5) } }
        }
        .aspectRatio(2 / 3, contentMode: .fit).clipShape(.rect(topLeadingRadius: 2, bottomLeadingRadius: 2, bottomTrailingRadius: 6, topTrailingRadius: 6))
    }
}

/// Fondo de tu tarjeta de compartir: azul, lavanda y durazno sobre papel
struct FondoTarjeta: View {
    var body: some View {
        ZStack {
            Color(claro: 0xF1EADF, oscuro: 0x232933)
            RadialGradient(colors: [Color(claro: 0xC9DCEB, oscuro: 0x35495B), .clear], center: .topLeading, startRadius: 0, endRadius: 230)
            RadialGradient(colors: [Color(claro: 0xD7D2EC, oscuro: 0x443F5C), .clear], center: .trailing, startRadius: 0, endRadius: 210)
            RadialGradient(colors: [Color(claro: 0xF4D3C1, oscuro: 0x55402F), .clear], center: .bottom, startRadius: 0, endRadius: 200)
        }
    }
}
struct SinSesion: View {
    var body: some View {
        VStack(spacing: 6) { Image(systemName: "book").font(.title2.weight(.light)).foregroundStyle(Color.calidoT); Text("Abre Lectómetro e inicia sesión").font(.caption).multilineTextAlignment(.center).foregroundStyle(Color.gris) }.frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}
struct SinLibro: View {
    var body: some View { VStack(alignment: .leading, spacing: 4) { Etiqueta("Lectómetro"); Spacer(); Text("¿Qué sigue?").font(.title3.weight(.light)).foregroundStyle(Color.tinta); Text("Elige tu próximo libro").font(.caption).foregroundStyle(Color.gris) }.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading) }
}
extension URL { static func app(_ r: String) -> URL { URL(string: "lectometro://" + r)! } }
