import Foundation

/// Lo que responde /api/widget (ver lib/resumen.js)
struct Resumen: Codable, Equatable {
    struct Hoy: Codable, Equatable { var min: Int; var meta: Int; var pct: Double { Swift.min(1, Double(min) / Double(max(1, meta))) } }
    struct Racha: Codable, Equatable { var actual: Int; var mejor: Int; var hoy: Bool }
    struct Nivel: Codable, Equatable { var n: String; var i: Int; var xp: Int; var pct: Double; var falta: Int; var sig: String? }
    struct Dia: Codable, Equatable, Identifiable { var d: String; var min: Int; var meta: Int; var id: String { d }; var numero: Int { Int(d.suffix(2)) ?? 0 }; var pct: Double { Double(min) / Double(max(1, meta)) } }
    struct Lomo: Codable, Equatable { var t: String; var p: Int }
    struct Reto: Codable, Equatable { var n: Int; var hechos: Int; var lomos: [Lomo] }
    struct Activa: Codable, Equatable { var libro: String; var desde: Double?; var acum: Double; var corriendo: Bool }
    struct Libro: Codable, Equatable, Identifiable {
        var id: String, titulo: String, autor: String, pag: Int, paginas: Int, portada: String
        var faltaMin: Int?, llegada: String?
        var pct: Double { min(1, Double(pag) / Double(max(1, paginas))) }
        var porciento: Int { Int((pct * 100).rounded()) }
        var faltan: Int { max(0, paginas - pag) }
    }
    var ahora: Double, dia: String, nombre: String
    var hoy: Hoy, racha: Racha, nivel: Nivel, libros: [Libro], semana: [Dia], mes: [Dia], reto: Reto, activa: Activa?

    /// Momento desde el que un cronómetro nativo cuenta solo, sin gastar actualizaciones
    var inicioCronometro: Date? {
        guard let a = activa, a.corriendo, let d = a.desde else { return nil }
        return Date(timeIntervalSince1970: d / 1000 - a.acum)
    }
    func libro(_ id: String?) -> Libro? { libros.first { $0.id == id } ?? libros.first }

    static let ejemplo: Resumen = {
        let sem = [26, 34, 26, 41, 0, 0, 0], hoy = 24
        func f(_ n: Int) -> String { String(format: "2026-12-%02d", n) }
        return Resumen(ahora: 0, dia: f(hoy), nombre: "Lector", hoy: .init(min: 18, meta: 25), racha: .init(actual: 12, mejor: 21, hoy: false),
            nivel: .init(n: "Intermedio", i: 1, xp: 826, pct: 0.4, falta: 774, sig: "Avanzado"),
            libros: [.init(id: "x", titulo: "Mi libro", autor: "Su autor", pag: 261, paginas: 496, portada: "", faltaMin: 355, llegada: "2027-01-05")],
            semana: sem.enumerated().map { .init(d: f(21 + $0.offset), min: $0.element, meta: 25) },
            mes: (1...31).map { .init(d: f($0), min: $0 < hoy ? [30, 0, 26, 12, 28, 40][$0 % 6] : 0, meta: 25) },
            reto: .init(n: 12, hechos: 5, lomos: [397, 224, 254, 384, 310].map { .init(t: "Libro \($0)", p: $0) }), activa: nil)
    }()
}

enum Fechas {
    private static let lee: DateFormatter = { let f = DateFormatter(); f.dateFormat = "yyyy-MM-dd"; f.locale = Locale(identifier: "en_US_POSIX"); return f }()
    static func dia(_ s: String?) -> Date? { s.flatMap { lee.date(from: $0) } }
    static func bonita(_ s: String?) -> String? { dia(s)?.formatted(.dateTime.day().month(.wide).locale(Locale(identifier: "es_MX"))) }
    static func mes(_ s: String) -> String { dia(s)?.formatted(.dateTime.month(.wide).locale(Locale(identifier: "es_MX"))) ?? "" }
}
func duracion(_ min: Int) -> String { min < 60 ? "\(min) min" : "\(min / 60) h" + (min % 60 > 0 ? " \(min % 60) min" : "") }
func plural(_ n: Int, _ uno: String, _ varios: String) -> String { "\(n) \(n == 1 ? uno : varios)" }
