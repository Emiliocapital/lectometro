// Lectómetro · filtro de palabras. Revisa lo que se comparte con otras personas; las notas privadas no pasan por aquí.
// "bloquea": no se envía. "avisa": se envía y quien administra lo revisa. Ningún filtro es perfecto: por eso también hay reportes.
const LEET = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s" };
/* Letras de otros alfabetos que se ven igual */
const GEMELAS = { а: "a", е: "e", о: "o", р: "p", с: "c", х: "x", у: "y", і: "i", ѕ: "s", к: "k", м: "m", т: "t", в: "b", н: "h", п: "n", α: "a", ο: "o", ρ: "p", ν: "v", ι: "i", ε: "e", κ: "k", τ: "t" };
export function normal(t) {
  let s = String(t || "").normalize("NFKD").toLowerCase().replace(/[\p{M}\p{Cf}]/gu, "").replace(/[а-яіѕα-ω]/g, (c) => GEMELAS[c] || c);
  s = s.replace(/\b(\d{1,2})(anos?|anitos?|yo)\b/g, "$1 $2");
  s = s.replace(/[a-z0-9@$]+/g, (w) => (/[a-z]/.test(w) && /[013457@$]/.test(w) ? w.replace(/[013457@$]/g, (c) => LEET[c]) : w));
  s = s.replace(/[^a-z0-9]+/g, " ").replace(/([a-wyz])\1{2,}/g, "$1").replace(/x{3,}/g, "xxx").trim();
  return s.replace(/\b(?:[a-z] ){3,}[a-z]\b/g, (w) => { const j = w.replace(/ /g, ""); return `${j} ${j.slice(1)}`; });
}
const FOTO = "(?:fot(?:os?|it[ao]s?|ografias?)|videos?|videitos?|pics?|imagenes|imagen|contenido)";
const PIDE = "(?:manda|mandame|envia|enviame|pasa|pasame|rola|rolame)", VENDE = "(?:vendo|vende|compro|intercambio|cambio)";
/* siempre se detiene */
const CLARO = new RegExp(`\\b(?:p ?o{0,2} ?rno|porn|pornhub|xvideos|xnxx|onlyfans|nudes?|sendnudes?|sexting|sexcam|hentai|zoofili\\w*|follar\\w*|dildos?|blowjobs?|dick pics?|sexo (?:gratis|conmigo|contigo|casual|virtual)|(?:quieres|quiero|buscas|busco|tengamos|(?:vamos a|podemos|quiero|quieres) (?:tener|hacer)) sexo|(?:quiero|vamos a|ganas de) co[gj]er(?:te|me|nos)(?! (?:de|por|la mano|del|en brazos))|co[gj]er contigo|(?:quiero|vamos a) cojer|(?:tu|mi) (?:pene|vagina|verga|panocha)|(?:tus|mis) tetas|(?:una|dame|darte|hacerte|hazme) mamada (?:rica|a ti)|(?:dame|darte|hacerte|hazme) (?:una )?mamada|${FOTO} (?:\\w+ ){0,2}(?:hot(?! sale)|xxx|encuerad[ao]s?|sin ropa|en ropa interior)|(?:tu|tus|una|mi|mis|${PIDE}) ${FOTO} (?:\\w+ ){0,2}(?:desnud[ao]s?|intim[ao]s?)|(?:${PIDE}|${VENDE}|mando|paso) (?:\\w+ )?contenido (?:\\w+ )?sexual|desnudate|encuerate|quitate la (?:ropa|blusa)|quiero verte (?:desnud[ao]|sin ropa)|send (?:me )?nudes?|tu pac?ks?(?! (?:de|con|completo)\\b)|${PIDE} (?:(?:el|un|mi) )?pac?ks?(?! (?:de|con|completo)\\b)|${VENDE} (?:(?:mi|el|un|mis) )?packs?(?:$| (?:hot|xxx|sexy|barat[oa]s?|de (?:fotos|videos|chic[ao]s|mujeres|morr[ao]s)|por (?:whats\\w*|telegram|inbox|privado|dm)|\\d+ (?:pesos|varos|mxn))\\b))\\b`);
/* se detiene salvo que se hable de un libro, salud o educación */
const TERMINO = new RegExp(`\\b(?:porno\\w*|necrofili\\w*|penes?|vaginas?|tetas|panochas?|masturb\\w*|orgasmos?|eyacul\\w*|sexo (?:oral|anal)|(?:tener|hacer) sexo|${FOTO} (?:\\w+ ){0,2}(?:desnud[ao]s?|intim[ao]s?))\\b`);
/* Hablar de un libro, de salud o de educación no es pedir nada: ahí los términos se permiten */
const CONTEXTO = /\b(?:libros?|novelas?|ensayos?|capitulos?|personajes?|protagonistas?|autora?|resenas?|poemas?|cuentos?|trama|lectura|teatro|biografia|biologia|medic[oa]s?|salud|cancer|pubertad|educacion|anatomia|receta)\b/;
const CONT = /\bcontenido (?:\w+ )?sexual\b/, SEXO_MENORES = new RegExp(`\\b(?:sexo|contenido (?:\\w+ )?sexual) (?:con|de) (?:un |una |tu |mi )?(?:${"nin[oa]s?|menor(?:es)?|adolescentes?|bebes?"})\\b`), AVISO = /\bno (?:\w+ ){0,2}para (?:\w+ )?/;
const TITULOS = /\b(?:monologos de la vagina|sin tetas no hay paraiso|el poder que protege a la pornografia infantil|la funcion del orgasmo)\b/g;
const MENOR = /\b(?:menor(?:es)?(?! de (?:[2-9]\d|1[89]))|menorcit[ao]s?|nin[oa]s?|ninit[ao]s?|bebes?|adolescentes?|infantil(?:es)?|colegialas?|chiquill[ao]s?|kids?|child(?:ren)?|teens?|underage|preteens?|de (?:primaria|secundaria)|(?<!\b(?:hace|durante|tras|despues de|casi) )(?:[3-9]|1[0-7]|diez|once|doce|trece|catorce|quince|dieciseis|diecisiete) (?:anos|anitos|yo))\b/;
const GENTE = "(?:ninas|ninos|menores|bebes|jovencitas)", OBRA = "(?:libros?|cuentos?|novelas?|comics?|historias?|lecturas?|mangas?|ejemplares|titulos)";
const MENORES = new RegExp(`\\b(?:child porn\\w*|csam|pedoporn\\w*|(?:vendo|vende|compro|intercambio|consigo|busco|ofrezco|rento|cambio) (?:\\w+ )?${GENTE}(?: (?:para|por|baratas|baratos|virgenes))? ?(?:sexo|servicios?|dinero|virgenes|citas|acompanantes)|(?<!\\b${OBRA} (?:\\w+ ){0,3}para (?:\\w+ ){0,2})${GENTE} (?:en venta|disponibles)|${GENTE} (?:virgenes|para (?:citas|clientes|servicios?)))\\b`);
const PORNO_MENORES = /\bporno(?:grafia)? (?:infantil|(?:de|con) (?:menores|nin[oa]s))\b/, TRATO = /\b(?:vendo|compro|busco|tengo|paso|cambio|intercambio|quiero|manda\w*|pasa\w*) (?:\w+ )?porno/;
const TEMA = /\b(?:pedofil\w*|(?:red|redes|victimas?) de trata|trata de (?:menores|blancas|personas)|la trata de nin[oa]s|trafico de (?:menores|ninos|ninas|organos)|abus(?:o|ar) (?:sexual|de menores|infantil))\b/;
const SOSPECHA = /\b(?:no (?:se lo |se la |les? )?(?:digas|cuentes|platiques|comentes) (?:nada |esto )?a (?:tus? (?:papas?|mamas?|padres?|familia|tutor|maestr[ao]s?)|nadie (?:que hablamos|de (?:esto|nosotros)))|que tus? (?:papas?|mamas?|padres) no (?:se enteren?|sepan?)|(?:es|sera|seria) nuestro secreto|secreto entre (?:tu y yo|nosotros)|que quede entre (?:nosotros|tu y yo)|que (?:ropa )?(?:traes|llevas) puest[oa]|que ropa traes|(?:borra|elimina) (?:los|estos|el|este|esta|la) (?:mensajes?|chat|conversacion)|estas sol(?:it)?[ao] en (?:tu )?casa|don ?t tell your (?:parents|mom|dad))\b/;
/* Señales de acercamiento: solo avisan, y solo si hay un menor en la conversación */
const CON_MENOR = new RegExp(`\\b(?:(?:mandame|enviame|pasame) (?:\\w+ ){0,2}(?:foto|fotito|video|selfie)s?(?! (?:de (?:la|el|los|las|tu|un)|del) (?:portada|libros?|librero|autora?|pagina|contraportada))|(?:manda|quiero ver) (?:una |tu |tus )?(?:foto|selfie)s?|donde vives|en que colonia vives|manda\\w* tu ubicacion|nos vemos (?:a solas|(?:a )?solos)|no (?:se lo |les? )?(?:digas|cuentes) a nadie(?! (?:el final|como|quien|que pasa))|estas sol(?:it)?[ao]|a que hora (?:llegan|salen|se van) tus papas|tus papas (?:revisan|ven|checan) tu (?:cel\\w*|telefono)|(?:pasame|dame|mandame) tu (?:whats\\w*|wa|numero|cel\\w*|telefono|insta\\w*|snap\\w*|telegram|discord)|(?:agregame|hablemos|hablamos|escribeme) (?:a|al|en|por) (?:whats\\w*|insta\\w*|snap\\w*|telegram|discord)|muy madur[ao] para tu edad|la edad no importa|aparentas mas edad|(?:te (?:mando|regalo|doy|hago)) (?:una |un )?(?:recarga|deposito|robux|dinero)|te pago si|prende (?:la|tu) camara|ensename tu cuerpo|paso por ti|send (?:me )?(?:a )?pics?)\\b`);
const TELEFONO = /(?<!\d ?)(?:52 ?1? ?)?(?:\d ?){9}\d(?! ?\d)/;
export function revisarTexto(t, { menor = false } = {}) {
  const s = normal(t).replace(TITULOS, " "); if (!s.trim()) return { ok: true };
  const ctx = CONTEXTO.test(s), pm = PORNO_MENORES.test(s) || SEXO_MENORES.test(s), claro = CLARO.test(s), term = TERMINO.test(s), nino = MENOR.test(s);
  if (MENORES.test(s) || (pm && (!ctx || TRATO.test(s))) || (claro && nino)) return { ok: false, motivo: "menores" };
  if (pm) return { ok: true, avisa: "sospecha" };
  if (claro) return { ok: false, motivo: "sexual", conMenor: menor };
  if (term && !ctx) return { ok: false, motivo: nino ? "menores" : "sexual", conMenor: menor };
  if ((term && (nino || menor)) || (nino && CONT.test(s) && !AVISO.test(s)) || SOSPECHA.test(s) || (TEMA.test(s) && !ctx)) return { ok: true, avisa: "sospecha" };
  if (menor && (CON_MENOR.test(s) || (TELEFONO.test(s) && !/\bisbn\b/.test(s)))) return { ok: true, avisa: "sospecha" };
  return { ok: true };
}

/* ---------- ligas de compra ---------- */
const TIENDAS = [["gandhi.com.mx", "Gandhi"], ["elsotano.com", "El Sótano"], ["porrua.mx", "Porrúa"], ["fondodeculturaeconomica.com", "Fondo de Cultura Económica"], ["buscalibre.com.mx", "Buscalibre"], ["buscalibre.com", "Buscalibre"], ["amazon.com.mx", "Amazon México"], ["amazon.com", "Amazon"], ["amazon.es", "Amazon España"], ["mercadolibre.com.mx", "Mercado Libre"], ["mercadolibre.com.ar", "Mercado Libre"], ["mercadolibre.com.co", "Mercado Libre"], ["casadellibro.com", "Casa del Libro"], ["penguinlibros.com", "Penguin Libros"], ["planetadelibros.com.mx", "Planeta de Libros"], ["planetadelibros.com", "Planeta de Libros"], ["librosmexico.mx", "Libros México"], ["pendulo.com", "El Péndulo"], ["educal.com.mx", "Educal"], ["liverpool.com.mx", "Liverpool"], ["sanborns.com.mx", "Sanborns"], ["walmart.com.mx", "Walmart"], ["iberlibro.com", "IberLibro"], ["abebooks.com", "AbeBooks"], ["todostuslibros.com", "Todos tus libros"], ["bookshop.org", "Bookshop"], ["barnesandnoble.com", "Barnes & Noble"], ["kobo.com", "Kobo"], ["books.apple.com", "Apple Books"], ["play.google.com", "Google Play"], ["books.google.com", "Google Books"], ["audible.com", "Audible"], ["storytel.com", "Storytel"], ["scribd.com", "Scribd"]];
const CORTAS = /(^|\.)(bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|cutt\.ly|ow\.ly|rebrand\.ly|shorturl\.at|t\.me|wa\.me|telegram\.(me|org)|discord\.(gg|com)|mega\.nz|onlyfans\.com|whatsapp\.com|instagram\.com|snapchat\.com|signal\.me|linktr\.ee|buff\.ly|lnkd\.in)$/, SUCIAS = /porn|xxx|xvideos|xnxx|(?<!es|sus|middle|wes)sex|hentai|escort|casino|apuesta/;
/* Solo https y con el nombre del sitio a la vista: nada de acortadores ni de direcciones que escondan a dónde llevan */
export function revisarLiga(v) {
  let u; const s = String(v || "").trim(); try { u = new URL(/^[a-z]+:/i.test(s) ? s : "https://" + s); } catch { return { error: "Esa liga no parece válida. Cópiala completa desde la tienda." }; }
  const h = u.hostname.toLowerCase().replace(/^www\./, "");
  if (u.protocol !== "https:" || u.username || u.password || u.port || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(h) || h.startsWith("xn--") || h.includes(".xn--") || u.href.length > 900) return { error: "Esa liga no es segura. Usa la dirección completa de la tienda, con https." };
  if (/(^|\.)lectometro\.pages\.dev$/.test(h)) return { error: "Para recomendar un libro de la app usa el botón Libro. Aquí va la liga de la tienda." };
  if (CORTAS.test(h)) return { error: "No aceptamos ligas acortadas ni de otros chats. Pega la dirección completa de la tienda." };
  const tienda = TIENDAS.find(([d]) => h === d || h.endsWith("." + d))?.[1] || "";
  if (!tienda && (SUCIAS.test(h) || !revisarTexto(decodeURIComponentSeguro(u.pathname + " " + u.search)).ok)) return { error: "Esa liga no se puede compartir aquí." };
  return { liga: u.href, tienda };
}
const decodeURIComponentSeguro = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
