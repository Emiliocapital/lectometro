import SwiftUI
import WidgetKit

// MARK: Avance del libro
struct VistaAvance: View {
    let e: Entrada; var como: WidgetFamily? = nil // «como» fuerza un tamaño en muestras
    @Environment(\.widgetFamily) private var real
    private var f: WidgetFamily { como ?? real }
    var body: some View {
        if e.r == nil { cerrado } else if let l = e.libro { libro(l).widgetURL(.app("libro/\(l.id)")) } else { SinLibro().widgetURL(.app("buscar")) }
    }
    @ViewBuilder private var cerrado: some View {
        #if os(iOS)
        if f == .accessoryCircular { Image(systemName: "book") } else if f == .accessoryRectangular { Text("Abre Lectómetro") } else { SinSesion() }
        #else
        SinSesion()
        #endif
    }
    private func ring(_ l: Resumen.Libro, _ t: CGFloat, _ letra: CGFloat) -> some View { Anillo(pct: l.pct, grueso: t * 0.12) { Text("\(l.porciento)%").font(.system(size: letra, weight: .medium)).monospacedDigit().foregroundStyle(Color.tinta) }.frame(width: t, height: t) }
    @ViewBuilder private func libro(_ l: Resumen.Libro) -> some View {
        switch f {
        #if os(iOS)
        case .accessoryCircular: Gauge(value: l.pct) { Image(systemName: "book.fill") } currentValueLabel: { Text("\(l.porciento)") }.gaugeStyle(.accessoryCircularCapacity)
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 2) { Text(l.titulo).font(.headline).lineLimit(1).widgetAccentable(); Text("pág. \(l.pag) de \(l.paginas)").font(.caption); Gauge(value: l.pct) {}.gaugeStyle(.accessoryLinearCapacity) }
        #endif
        case .systemMedium:
            HStack(spacing: 16) {
                VStack(alignment: .leading, spacing: 2) {
                    Etiqueta("Voy leyendo")
                    Text(l.titulo).font(.system(size: 19, weight: .light)).foregroundStyle(Color.tinta).lineLimit(2).minimumScaleFactor(0.85)
                    Text(l.autor).font(.system(size: 12)).foregroundStyle(Color.gris).lineLimit(1)
                    Spacer(minLength: 6)
                    HStack(spacing: 11) {
                        ring(l, 54, 13)
                        VStack(alignment: .leading, spacing: 1) {
                            Text("pág. \(l.pag) de \(l.paginas)").font(.system(size: 13, weight: .medium)).monospacedDigit().foregroundStyle(Color.tinta)
                            Text(Fechas.bonita(l.llegada).map { "Terminas el \($0)" } ?? l.faltaMin.map { "≈ \(duracion($0)) para terminar" } ?? "Faltan \(plural(l.faltan, "página", "páginas"))").font(.system(size: 11)).foregroundStyle(Color.gris).lineLimit(2)
                        }
                    }
                }.frame(maxWidth: .infinity, alignment: .leading)
                Portada(libro: l, datos: e.portada).shadow(color: .black.opacity(0.28), radius: 9, y: 6)
            }
        case .systemLarge:
            VStack(alignment: .leading, spacing: 12) {
                Etiqueta("Voy leyendo")
                Portada(libro: l, datos: e.portada).shadow(color: .black.opacity(0.28), radius: 14, y: 9).frame(maxWidth: .infinity)
                HStack(spacing: 14) {
                    ring(l, 66, 16)
                    VStack(alignment: .leading, spacing: 2) { Text(l.titulo).font(.system(size: 19, weight: .light)).foregroundStyle(Color.tinta).lineLimit(2); Text("pág. \(l.pag) de \(l.paginas)").font(.system(size: 13)).monospacedDigit().foregroundStyle(Color.gris); if let t = Fechas.bonita(l.llegada) { Text("Terminas el \(t)").font(.system(size: 12)).foregroundStyle(Color.gris) } }
                }
            }
        default:
            VStack(alignment: .leading, spacing: 0) {
                HStack(alignment: .top) { Portada(libro: l, datos: e.portada).frame(height: 66).shadow(color: .black.opacity(0.25), radius: 5, y: 3); Spacer(minLength: 4); ring(l, 58, 14) }
                Spacer(minLength: 6)
                Text(l.titulo).font(.system(size: 14, weight: .medium)).foregroundStyle(Color.tinta).lineLimit(2).minimumScaleFactor(0.9)
                Text("pág. \(l.pag) de \(l.paginas)").font(.system(size: 11)).monospacedDigit().foregroundStyle(Color.gris)
            }.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        }
    }
}

// MARK: Portada que se revela
struct VistaRevela: View {
    let e: Entrada
    var body: some View {
        if e.r == nil { SinSesion().padding() } else if let l = e.libro {
            GeometryReader { g in
                let corte = g.size.height * l.pct
                ZStack(alignment: .top) {
                    tapa(l, g.size).saturation(0).opacity(0.16).blur(radius: 5)
                    tapa(l, g.size).mask(alignment: .top) { Rectangle().frame(height: corte) }
                    if l.pct > 0 && l.pct < 1 { Rectangle().fill(Color.calido).frame(height: 2).shadow(color: .calido, radius: 4).offset(y: corte - 1) }
                    Text("\(l.porciento)%").font(.system(size: 15, weight: .semibold)).monospacedDigit().foregroundStyle(.white).padding(.horizontal, 10).padding(.vertical, 5)
                        .background(.black.opacity(0.55), in: .capsule).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomTrailing).padding(12)
                }
            }.widgetURL(.app("libro/\(l.id)"))
        } else { SinLibro().padding().widgetURL(.app("buscar")) }
    }
    private func tapa(_ l: Resumen.Libro, _ s: CGSize) -> some View {
        Group { if let i = imagen(e.portada) { i.resizable().widgetAccentedRenderingMode(.fullColor).scaledToFill() } else { Rectangle().fill(Color.pastel(l.titulo)).overlay { Text(l.titulo).font(.headline).foregroundStyle(Color(red: 0.18, green: 0.22, blue: 0.27)).multilineTextAlignment(.center).padding() } } }
            .frame(width: s.width, height: s.height, alignment: .top).clipped()
    }
}

// MARK: Hoy y racha
struct Llama: View { let n: Int; var t: CGFloat = 13; var body: some View { HStack(spacing: 3) { Image(systemName: "flame.fill").foregroundStyle(n > 0 ? Color.calido : Color.linea).widgetAccentable(); Text("\(n)").foregroundStyle(Color.tinta) }.font(.system(size: t, weight: .semibold)).monospacedDigit() } }
struct VistaHoy: View {
    let e: Entrada; var como: WidgetFamily? = nil // «como» fuerza un tamaño en muestras
    @Environment(\.widgetFamily) private var real
    private var f: WidgetFamily { como ?? real }
    var body: some View { if let r = e.r { datos(r).widgetURL(.app("leer")) } else { cerrado } }
    @ViewBuilder private var cerrado: some View {
        #if os(iOS)
        if f == .accessoryCircular { Image(systemName: "book") } else if f == .accessoryInline { Text("Abre Lectómetro") } else { SinSesion() }
        #else
        SinSesion()
        #endif
    }
    private func anillo(_ r: Resumen, _ n: CGFloat) -> some View {
        Anillo(pct: r.hoy.pct, color: r.hoy.pct >= 1 ? .bien : .azul, grueso: 9) { VStack(spacing: -1) { Text("\(r.hoy.min)").font(.system(size: n, weight: .light)).monospacedDigit().foregroundStyle(Color.tinta); Text("de \(r.hoy.meta) min").font(.system(size: 10)).foregroundStyle(Color.gris) } }
    }
    @ViewBuilder private func datos(_ r: Resumen) -> some View {
        switch f {
        #if os(iOS)
        case .accessoryCircular: Gauge(value: r.hoy.pct) { Image(systemName: "book.fill") } currentValueLabel: { Text("\(r.hoy.min)") }.gaugeStyle(.accessoryCircular)
        case .accessoryInline: Text("\(Image(systemName: "flame.fill")) \(plural(r.racha.actual, "día", "días")) · \(r.hoy.min)/\(r.hoy.meta) min")
        #endif
        case .systemMedium:
            HStack(spacing: 20) {
                anillo(r, 32).aspectRatio(1, contentMode: .fit)
                VStack(alignment: .leading, spacing: 4) {
                    HStack { Etiqueta("Tu semana"); Spacer(); Llama(n: r.racha.actual) }
                    Text(duracion(r.semana.reduce(0) { $0 + $1.min })).font(.system(size: 22, weight: .light)).foregroundStyle(Color.tinta)
                    Barras(dias: r.semana, hoy: r.dia)
                }
            }
        default:
            VStack(spacing: 6) { HStack { Etiqueta("Hoy"); Spacer(); Llama(n: r.racha.actual) }; anillo(r, 30) }
        }
    }
}
struct Barras: View {
    let dias: [Resumen.Dia], hoy: String
    var body: some View {
        let tope = Double(max(dias.map(\.min).max() ?? 0, (dias.first?.meta ?? 20) * 5 / 4))
        HStack(alignment: .bottom, spacing: 6) {
            ForEach(Array(dias.enumerated()), id: \.offset) { k, d in
                VStack(spacing: 3) {
                    GeometryReader { g in RoundedRectangle(cornerRadius: 3).fill(d.d == hoy ? Color.calido : d.pct >= 1 ? Color.azul : d.min > 0 ? Color.azul.opacity(0.45) : Color.linea).frame(height: max(3, g.size.height * Double(d.min) / tope)).frame(maxHeight: .infinity, alignment: .bottom).widgetAccentable(d.pct >= 1) }
                    Text(["L", "M", "M", "J", "V", "S", "D"][k % 7]).font(.system(size: 9, weight: d.d == hoy ? .bold : .regular)).foregroundStyle(d.d == hoy ? Color.tinta : Color.gris)
                }
            }
        }
    }
}

// MARK: Calendario de lectura
struct VistaMes: View {
    let e: Entrada
    var body: some View {
        if let r = e.r {
            let hueco = Fechas.dia(r.mes.first?.d).map { (Calendar(identifier: .gregorian).component(.weekday, from: $0) + 5) % 7 } ?? 0
            VStack(alignment: .leading, spacing: 4) {
                HStack { Etiqueta(Fechas.mes(r.dia)); Spacer(); Llama(n: r.racha.actual, t: 11) }
                Grid(horizontalSpacing: 0, verticalSpacing: 1) {
                    GridRow { ForEach(Array("LMMJVSD".enumerated()), id: \.offset) { Text(String($0.element)).font(.system(size: 9, weight: .semibold)).foregroundStyle(Color.gris).frame(maxWidth: .infinity) } }
                    let celdas: [Resumen.Dia?] = Array(repeating: nil, count: hueco) + r.mes.map { $0 }
                    ForEach(0..<((celdas.count + 6) / 7), id: \.self) { s in GridRow { ForEach(0..<7, id: \.self) { k in celda(s * 7 + k < celdas.count ? celdas[s * 7 + k] : nil, r.dia) } } }
                }.frame(maxHeight: .infinity)
            }.widgetURL(.app("perfil"))
        } else { SinSesion() }
    }
    @ViewBuilder private func celda(_ d: Resumen.Dia?, _ hoy: String) -> some View {
        if let d {
            let lleno = d.pct >= 1, algo = d.min > 0
            Text("\(d.numero)").font(.system(size: 10, weight: algo || d.d == hoy ? .bold : .medium)).monospacedDigit()
                .foregroundStyle(lleno ? Color.papel : d.d > hoy ? Color.gris.opacity(0.6) : Color.tinta).frame(maxWidth: .infinity, maxHeight: .infinity)
                .background { Circle().fill(lleno ? Color.bien : algo ? Color.bien.opacity(0.28) : .clear).padding(-0.5).widgetAccentable(lleno); if d.d == hoy { Circle().stroke(Color.calidoT, lineWidth: 1.5).padding(-1.5) } }
        } else { Color.clear.frame(maxWidth: .infinity, maxHeight: .infinity) }
    }
}

// MARK: Reto del año
struct VistaReto: View {
    let e: Entrada
    var body: some View {
        if let r = e.r {
            let total = min(24, max(r.reto.n, r.reto.lomos.count))
            VStack(alignment: .leading, spacing: 7) {
                HStack { Etiqueta("Reto \(r.dia.prefix(4))"); Spacer(); Text("\(r.reto.hechos) de \(r.reto.n)").font(.system(size: 13, weight: .medium)).monospacedDigit().foregroundStyle(Color.tinta) }
                GeometryReader { g in
                    HStack(alignment: .bottom, spacing: 3) {
                        ForEach(0..<total, id: \.self) { k in
                            if k < r.reto.lomos.count { let l = r.reto.lomos[k]
                                UnevenRoundedRectangle(topLeadingRadius: 2, topTrailingRadius: 2).fill(Color.pastel(l.t).gradient).overlay(alignment: .top) { Rectangle().fill(.black.opacity(0.22)).frame(height: 1.5).padding(.top, 6) }.overlay(alignment: .bottom) { Rectangle().fill(.black.opacity(0.22)).frame(height: 1.5).padding(.bottom, 7) }
                                    .frame(height: g.size.height * min(1, 0.6 + Double(l.p) / 1400)).widgetAccentable()
                            } else { UnevenRoundedRectangle(topLeadingRadius: 2, topTrailingRadius: 2).stroke(Color.gris.opacity(0.45), style: .init(lineWidth: 1, dash: [3, 3])).frame(height: g.size.height * (0.6 + Double((k * 37) % 28) / 100)) }
                        }
                    }.frame(maxHeight: .infinity, alignment: .bottom)
                }
                RoundedRectangle(cornerRadius: 2).fill(Color.calido.opacity(0.75)).frame(height: 4).padding(.top, -7)
                Text(r.reto.hechos >= r.reto.n ? "¡Reto cumplido!" : "\(plural(r.reto.n - r.reto.hechos, "libro", "libros")) más y lo logras").font(.system(size: 12)).foregroundStyle(Color.gris)
            }.widgetURL(.app("biblioteca?s=leidos"))
        } else { SinSesion() }
    }
}

// MARK: Cronómetro y temporizador
struct VistaCrono: View {
    let e: Entrada; var como: WidgetFamily? = nil // «como» fuerza un tamaño en muestras
    @Environment(\.widgetFamily) private var real
    private var f: WidgetFamily { como ?? real }
    var body: some View {
        if let r = e.r {
            if let a = r.activa { enCurso(r, a) } else if let l = e.libro { reposo(l) } else { SinLibro().widgetURL(.app("buscar")) }
        } else { SinSesion() }
    }
    private func enCurso(_ r: Resumen, _ a: Resumen.Activa) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack(spacing: 5) { Circle().fill(a.corriendo ? Color.calido : Color.gris).frame(width: 7, height: 7); Text(a.corriendo ? "Leyendo" : "En pausa").font(.system(size: 12, weight: .medium)).foregroundStyle(Color.gris) }
            Spacer(minLength: 0)
            Group { if let i = r.inicioCronometro { Text(i, style: .timer) } else { Text(Duration.seconds(a.acum).formatted(.time(pattern: a.acum >= 3600 ? .hourMinuteSecond : .minuteSecond))) } }
                .font(.system(size: 34, weight: .light)).monospacedDigit().foregroundStyle(Color.tinta).lineLimit(1).minimumScaleFactor(0.6)
            Text(r.libro(a.libro)?.titulo ?? "").font(.system(size: 13)).foregroundStyle(Color.gris).lineLimit(2)
        }.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).widgetURL(.app("leer"))
    }
    @ViewBuilder private func reposo(_ l: Resumen.Libro) -> some View {
        if f == .systemMedium {
            VStack(alignment: .leading, spacing: 8) {
                Etiqueta("¿Cuánto quieres leer?")
                Text(l.titulo).font(.system(size: 18, weight: .light)).foregroundStyle(Color.tinta).lineLimit(1)
                Spacer(minLength: 0)
                HStack(spacing: 8) { ForEach([10, 20, 30, 45], id: \.self) { n in Link(destination: .app("leer?min=\(n)")) { VStack(spacing: 0) { Text("\(n)").font(.system(size: 20, weight: .light)).monospacedDigit(); Text("min").font(.system(size: 10)) }.foregroundStyle(Color.tinta).frame(maxWidth: .infinity).padding(.vertical, 9).background(Color.calido.opacity(0.2), in: .rect(cornerRadius: 13)) } } }
            }.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        } else {
            VStack(alignment: .leading, spacing: 4) {
                Etiqueta("Leer"); Spacer(minLength: 0)
                Text(l.titulo).font(.system(size: 16, weight: .light)).foregroundStyle(Color.tinta).lineLimit(3)
                HStack { Text("pág. \(l.pag)").font(.system(size: 12)).monospacedDigit().foregroundStyle(Color.gris); Spacer(); Image(systemName: "play.circle.fill").font(.system(size: 30)).foregroundStyle(Color.calidoT).widgetAccentable() }
            }.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).widgetURL(.app("leer"))
        }
    }
}
