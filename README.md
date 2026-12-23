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
- **Racha y meta diaria**, niveles, insignias y calendario de lectura.
- **Recomienda** según los géneros y autores que más lees.
- **Recordatorios** a tu hora habitual, con tu libro y tu racha; si ya leíste, no molesta.
- **Comparte** reseñas, tarjetas y mensajes. Tú decides quién ve lo que lees.

## Privacidad

Sin anuncios ni rastreadores de terceros. Para saber cuánta gente la usa se registra cuándo creas tu cuenta y entras, tu país y tipo de dispositivo, y si descargas la app o conectas widgets. No se guarda tu dirección IP. Desde tu perfil puedes descargar todos tus datos o borrar tu cuenta.

## Cómo está hecha

JavaScript sin frameworks ni compilación, sobre Cloudflare Pages Functions y D1.

| Carpeta | Contenido |
|---|---|
| `public/` | La app web |
| `functions/` | La API |
| `lib/` | Buscador, recordatorios, widgets y panel |
| `recordatorios/` | Worker que da la señal cada 15 minutos |
| `nativo/` | App de Mac y iPhone con widgets (SwiftUI y WidgetKit) |
| `migrations/` | Base de datos |

```sh
npx wrangler d1 migrations apply lectometro --local
npx wrangler d1 execute lectometro --local --file seed_catalogo.sql
npx wrangler pages dev public
```

Para tener tu propia copia crea tu base con `npx wrangler d1 create lectometro` y pon su `database_id` en `wrangler.toml` y `recordatorios/wrangler.toml`.

Los datos de libros vienen de [Open Library](https://openlibrary.org) y Google Libros.

¿Encontraste un error o tienes una idea? Abre un [issue](../../issues).
