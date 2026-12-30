// Lectómetro · portada pública: qué es, cómo funciona y a qué entras
import { LOGO, NIVELES, IAS, iaLogo } from "./base.js";

const DESB = ["Colores Vino y Beige, bingo del mes, resumen del año, cronómetro, notas y liga", "Bingo grande · colores Cielo y trueno y Peonía · marco pastel en tu foto", "Resumen de cada mes · mapa de tu año · colores Olivo y Bambú · sonido de lluvia", "Cambiar una casilla del bingo · color Mora · chimenea y cafetería · tarjeta revista", "Proponer el tema del mes · color Ylang ylang · marco legendario · corona"];
const tel = (src, alt, extra = "") => `<figure class="tel ${extra}"><img src="${src}" alt="${alt}" loading="lazy"></figure>`;

export function htmlPortada() {
  return `<div class="landing">
  <header class="l-nav"><a class="logo" href="/">${LOGO}Lectómetro</a><nav><a href="#como">Cómo funciona</a><a href="#funciones">Funciones</a><a href="#niveles">Niveles</a><a href="#privacidad">Privacidad</a><a href="#preguntas">Preguntas</a></nav><div class="row" style="gap:8px"><a class="btn sm" href="/entrar" data-ir="entrar">Entrar</a><a class="btn primary sm" href="/crear" data-ir="crear">Crear cuenta</a></div></header>

  <section class="l-hero"><div class="l-hero-txt"><span class="eyebrow">Tu club de lectura en el bolsillo</span><h1>Lee más.<br><span class="degradado">Compártelo</span> con quien quieras.</h1>
  <p>Lectómetro es una app para encontrar cualquier libro del mundo, medir cuánto lees, subir de nivel y comentar tus lecturas con tus amistades. Funciona en teléfono, tablet y computadora.</p>
  <div class="row" style="gap:10px"><a class="btn primary lg" href="/crear" data-ir="crear">Crear mi cuenta gratis</a><a class="btn lg" href="#como">Ver cómo funciona</a></div>
  <ul class="l-checks"><li>Gratis, sin anuncios</li><li>Tú decides quién ve lo que lees</li><li>Sin vender libros: te decimos dónde comprarlos</li></ul></div>
  <div class="l-hero-img">${tel("/capturas/inicio.jpg?v=2", "Inicio con tu meta de hoy y tu racha", "t1")}${tel("/capturas/celebracion.jpg?v=2", "Celebración al terminar un libro", "t2")}</div></section>

  <section class="l-sec l-que"><div><span class="eyebrow">¿A qué estás entrando?</span><h2>Una mezcla de diario de lectura, cronómetro y red social para lectores</h2></div>
  <div class="l-grid3"><div><b>📚 Tu biblioteca</b><p>Guarda lo que lees, lo que ya leíste, lo que quieres leer después y lo que quieres comprar. Cada libro con su portada, editorial, edición, páginas e ISBN.</p></div><div><b>⏱️ Tu tiempo de lectura</b><p>Un cronómetro mide cada sesión y te dice cuánto tardaste, tus páginas por hora y tus palabras por minuto. También puedes anotar a mano lo que leíste.</p></div><div><b>👥 Tu círculo</b><p>Agrega amistades, publica opiniones y reseñas, reacciona, comenta, manda libros por mensaje y compite sanamente en una liga semanal.</p></div></div></section>

  <section class="l-sec" id="como"><span class="eyebrow">Cómo funciona</span><h2>Tres pasos</h2>
  <ol class="l-pasos"><li><span>1</span><b>Encuentra tu libro</b><p>Escribe el título, el autor o un género, escanea el código de barras o tómale una foto a la portada. Buscamos en millones de libros, con todas sus ediciones y portadas.</p></li><li><span>2</span><b>Lee y registra</b><p>Activa el modo lectura con cronómetro y notas, o anota a mano las páginas del día. Al terminar un libro te mostramos tus estadísticas.</p></li><li><span>3</span><b>Sube de nivel y comparte</b><p>Cumple tu meta diaria para hacer crecer tu racha, gana experiencia, desbloquea premios y comparte tu avance con tarjetas para redes.</p></li></ol></section>

  <section class="l-sec" id="funciones"><span class="eyebrow">Funciones</span><h2>Todo lo que puedes hacer</h2>
  <div class="l-feat"><div class="l-feat-txt"><h3>Cualquier libro, con su portada</h3><p>Busca en las bibliotecas del mundo y elige la edición exacta que tienes en las manos. Lee la sinopsis y recibe recomendaciones del mismo autor, género y tema: «También te podría gustar».</p><ul><li>Búsqueda por título, autor, género, idioma o ISBN</li><li>Busca con una foto del libro</li><li>Tendencias y exploración sin fin</li></ul></div>${tel("/capturas/libro.jpg?v=2", "Ficha de un libro con su portada y datos")}</div>
  <div class="l-feat inv"><div class="l-feat-txt"><h3>Modo lectura</h3><p>Un cronómetro para concentrarte, con espacio para notas y frases importantes que solo tú ves. Pausa cuando quieras; al terminar, dinos en qué página te quedaste.</p><ul><li>Notas privadas por libro</li><li>Sonidos de ambiente al subir de nivel</li><li>Registra páginas sin cronómetro si leíste fuera de la app</li></ul></div>${tel("/capturas/lectura.jpg?v=2", "Pantalla de lectura con cronómetro y notas")}</div>
  <div class="l-feat"><div class="l-feat-txt"><h3>Tu libro, a la vista</h3><p>Pon widgets en la pantalla de inicio de tu iPhone o en el escritorio de tu Mac: tu avance, tu racha, el calendario de los días que lees, el reto del año y una portada que se va revelando.</p><ul><li>Se actualizan solos con lo que registras</li><li>Tócalos para seguir leyendo donde te quedaste</li><li>Empieza y pausa tu lectura desde el widget</li></ul></div>${tel("/capturas/widgets.jpg?v=2", "Widget de Lectómetro en la pantalla de inicio de un iPhone")}</div>
  <div class="l-feat inv"><div class="l-feat-txt"><h3>Opina, reacciona y conversa</h3><p>Publica reseñas con estrellas, frases favoritas o tu avance. Tus amistades reaccionan, comentan y califican. También pueden mandarse libros, fotos, audios y la liga de dónde comprarlos.</p><ul><li>Reacciones: 👍 ❤️ 😂 😮 😢 📚</li><li>Comentarios con calificación</li><li>Chat solo entre amistades</li></ul></div>${tel("/capturas/muro.jpg?v=2", "Muro con una reseña, reacciones y comentarios")}</div>
  <div class="l-grid3 l-mini"><div><b>☕ Una meta que se llena</b><p>Elige una figura (un café, una flor, la luna…) y complétala con tus minutos de cada día. Los días que cumples hacen crecer tu racha.</p></div><div><b>🛒 Tu carrito de libros</b><p>Guarda los libros que quieres conseguir y te mostramos dónde: Gandhi, Amazon, Mercado Libre, Buscalibre, Casa del Libro y más, según tu país.</p></div><div><b>🎉 Celebraciones</b><p>Cada libro terminado, cada meta cumplida y cada nivel nuevo se festeja. «¡Felicidades! Acabaste tu décimo libro».</p></div></div></section>

  <section class="l-sec" id="niveles"><span class="eyebrow">Niveles</span><h2>Cada página cuenta</h2><p class="l-lead">Ganas 1 punto por minuto leído, 1 por página y 100 por libro terminado. Cada nivel desbloquea algo nuevo.</p>
  <div class="l-niveles">${NIVELES.map((n, k) => `<div style="--c:var(--nv${k})"><span class="nivel-chip ${k === 4 ? "leyenda" : ""}" style="--c:var(--nv${k})"><i>${n.l}</i>${n.n}</span><b class="num">desde ${n.min.toLocaleString("es-MX")}</b><p>${DESB[k]}</p></div>`).join("")}</div></section>

  <section class="l-sec l-priv" id="privacidad"><div><span class="eyebrow">Privacidad</span><h2>Tú decides quién ve lo que lees</h2><p>Lo decide el servidor, no tu teléfono: si alguien no tiene permiso, tus datos ni siquiera le llegan.</p></div>
  <div class="l-grid2"><div><b>🌎 Todos</b><p>Cualquier persona con cuenta.</p></div><div><b>👥 Amistades</b><p>Solo quien aceptaste. Es la opción inicial.</p></div><div><b>⭐ Contactos elegidos</b><p>Solo las amistades que tú eliges, una por una.</p></div><div><b>🔒 Solo yo</b><p>Tu diario privado.</p></div></div>
  <p class="muted small">Puedes descargar todos tus datos o borrar tu cuenta cuando quieras. Tu contraseña se guarda cifrada. Lee el <a href="/privacidad">aviso de privacidad</a> y los <a href="/terminos">términos y condiciones</a>.</p></section>

  <section class="l-sec"><span class="eyebrow">Opcional</span><h2>Conecta la IA que prefieras</h2><p class="l-lead">Si quieres, conecta tu propia cuenta de Claude, ChatGPT o Gemini para identificar libros por foto, traducir sinopsis o preguntarle dónde está más barato. Tu clave se queda en tu dispositivo. Sin IA, la app funciona completa.</p>
  <div class="row" style="gap:10px">${Object.keys(IAS).map((k) => `<span class="btn" style="cursor:default">${iaLogo(k)}</span>`).join("")}</div></section>

  <section class="l-sec" id="preguntas"><span class="eyebrow">Preguntas frecuentes</span><h2>Antes de entrar</h2>
  <div class="l-faq">
  <details><summary>¿Cuesta algo?</summary><p>No. Lectómetro es gratis y no tiene anuncios. Si conectas tu propia IA, sus consultas las cobra esa empresa a tu cuenta.</p></details>
  <details><summary>¿Venden libros?</summary><p>No. Te mostramos dónde conseguir cada libro (por ISBN, en librerías de tu país y del mundo) y tú compras directo en la tienda.</p></details>
  <details><summary>¿Qué datos me piden?</summary><p>Nombre, usuario, correo, edad y una contraseña. La edad mínima es 13 años.</p></details>
  <details><summary>¿Qué pasa si olvido mi contraseña?</summary><p>Al crear tu cuenta te damos un código de recuperación de 12 caracteres. Guárdalo: con él y tu correo pones una contraseña nueva.</p></details>
  <details><summary>¿Quién ve mis lecturas?</summary><p>Al principio, solo tus amistades. Puedes cambiarlo a Todos, Contactos elegidos o Solo yo, y elegir la visibilidad de cada publicación. Tu nombre, usuario, foto y descripción los ve cualquier persona con cuenta.</p></details>
  <details><summary>¿Qué registran de mi uso?</summary><p>Cuándo creas tu cuenta y entras, tu país y tipo de dispositivo, y si descargas la app o conectas widgets. Sirve para saber cuánta gente la usa. De tu red y tu aparato guardamos una huella cifrada, no la dirección IP, para que no vuelva quien fue dado de baja. No usamos rastreadores de publicidad. Quien administra puede consultar tu perfil, tus lecturas y tus publicaciones, sin cambiarlos; de tus mensajes, solo lo que el filtro señale o alguien reporte.</p></details>
  <details><summary>¿Funciona en mi teléfono?</summary><p>Sí. Se instala como app en iPhone, Android, tablet y computadora desde el navegador, sin tienda de apps.</p></details>
  <details><summary>¿La competencia es obligatoria?</summary><p>No. La liga premia la constancia, no la velocidad, y puedes ocultarte de ella cuando quieras.</p></details>
  </div></section>

  <section class="l-final"><h2>Tu próximo libro te está esperando</h2><p>Crea tu cuenta en un minuto y busca el primero.</p><a class="btn primary lg" href="/crear" data-ir="crear">Crear mi cuenta gratis</a><span class="small">¿Ya tienes cuenta? <a href="/entrar" data-ir="entrar">Entra aquí</a></span></section>
  <footer class="l-pie"><span class="logo">${LOGO}Lectómetro</span><span class="muted small">Datos de libros de Open Library y Google Libros.</span></footer>
  </div>`;
}
