# Lectómetro

**Lleva tus lecturas, gratis y en español.** Busca cualquier libro, mide cuánto lees, mantén tu racha y comparte con tus amistades.

### [Abrir Lectómetro →](https://lectometro.pages.dev)

![Widgets de Lectómetro](public/capturas/widgets-iphone.jpg)

## Úsala

| Dónde | Cómo |
|---|---|
| **iPhone** | Abre [lectometro.pages.dev](https://lectometro.pages.dev) en Safari → Compartir → «Agregar a inicio» |
| **Android** | Ábrela en Chrome → menú → «Instalar app» |
| **Mac** | [Descarga la app con widgets](https://lectometro.pages.dev/api/descargar/mac) (macOS 15 o más nuevo) |
| **Windows y otros** | Ábrela en Chrome o Edge → «Instalar» |

**Widgets:** en la app, Perfil → Widgets. En iPhone se ponen con [Scriptable](https://scriptable.app), que es gratuita.

## Qué hace

- **Busca** por título, autor o ISBN aunque lo escribas con errores o sin acentos, y muestra todas las ediciones.
- **Mide** tu tiempo con cronómetro y temporizador, o registra páginas a mano.
- **Meta diaria con figuras** que se completan mientras lees (un café, una flor, la luna…), racha, niveles, insignias y calendario de lectura.
- **Meta de libros del año**, con un librero que se va llenando.
- **Recomienda** según los géneros y autores que más lees.
- **Recordatorios** a tu hora habitual, con tu libro y tu racha; si ya cumpliste tu meta, no te la recuerdan.
- **Comparte** reseñas y tarjetas, y manda a tus amistades libros, fotos, audios y la liga de dónde comprarlos. Tú decides quién ve lo que lees.
- **Cinco niveles** que abren funciones, como los tomos de una colección; bingo lector de cada mes, resumen del año y un tema del mes que elige la comunidad.
- **Avisos** cuando te escriben, y un buzón donde pedir mejoras.

## Privacidad y seguridad

Sin anuncios ni rastreadores de publicidad. El [aviso de privacidad](https://lectometro.pages.dev/privacidad) explica qué se guarda, para qué y por cuánto tiempo. Desde tu perfil puedes descargar tus datos o borrar tu cuenta.

Lo que se comparte pasa por un filtro de palabras, y una IA revisa fotos y audios antes de entregarlos. Se puede reportar y bloquear. Las fotos y audios son solo entre personas de 18 años o más. ¿Encontraste una falla de seguridad? No la publiques en un issue: cuéntala en la app, en Perfil → Buzón.

## Cómo está hecha

JavaScript sin frameworks ni compilación, sobre Cloudflare Pages Functions, D1 y Workers AI. Las animaciones de libros usan un motor propio en canvas y WebGL (`public/js/motor.js` y `motor3d.js`), con sus propios programas de luz para el papel.

| Carpeta | Contenido |
|---|---|
| `public/` | La app web |
| `functions/` | La API |
| `lib/` | Buscador, recordatorios, widgets, moderación, comunidad y panel |
| `recordatorios/` | Worker que da la señal cada 15 minutos |
| `nativo/` | App de Mac y iPhone con widgets (SwiftUI y WidgetKit) |
| `migrations/` | Base de datos |
| `pruebas/` | Prueba automática de la meta |

```sh
npx wrangler d1 migrations apply lectometro --local
npx wrangler d1 execute lectometro --local --file seed_catalogo.sql
npx wrangler pages dev public --port 8791
```

Con ese servidor encendido, `node pruebas/meta.mjs` usa la app como una persona, con clics y teclas de verdad en Chrome, y te dice qué se rompió. Tarda menos de un minuto, crea su propia cuenta y la borra al terminar, y solo corre contra tu computadora. Necesita Node 22 y Google Chrome.

Para tener tu propia copia crea tu base con `npx wrangler d1 create lectometro` y pon su `database_id` en `wrangler.toml` y `recordatorios/wrangler.toml`.

El aviso de privacidad toma el nombre, domicilio y contacto de quien responde por los datos de la tabla `ajustes`, clave `legal`, con la forma `{"responsable":"","domicilio":"","contacto":""}`. No los escribas en el código.

Los datos de libros vienen de [Open Library](https://openlibrary.org) y Google Libros.

¿Encontraste un error o tienes una idea? Abre un [issue](../../issues).
