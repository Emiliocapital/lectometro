# Lectómetro para Mac, iPhone y iPad

App nativa ligera: abre lectometro.pages.dev en su propia ventana y agrega widgets de verdad
(Avance, Portada que se revela, Hoy y tu racha, Calendario, Reto del año y Cronómetro).

- `App/` ventana web y vínculo con la cuenta · `Widgets/` los seis widgets · `Compartido/` datos que usan ambos.
- `python3 generar.py` rehace el proyecto de Xcode. Agregar un `.swift` a esas carpetas no lo requiere.
- Los widgets leen `GET /api/widget` con una llave de solo lectura que la app pide al iniciar sesión.
  En Mac se guarda en `~/Library/Application Support/Lectometro`; en iPhone, en el grupo `group.dev.pages.lectometro`.

## Instalar en esta Mac (sin cuenta de Apple)

    ./instalar-mac.sh

Luego: abre Lectómetro, inicia sesión, clic derecho en el escritorio → Editar widgets → Lectómetro.

## Instalar en un iPhone

1. En Xcode: Settings → Accounts → + → tu Apple ID (una sola vez).
2. Conecta el iPhone con el cable y toca «Confiar».
3. `./instalar-iphone.sh`

Con un Apple ID gratuito la app dura 7 días: vuelve a correr el paso 3 para renovarla.
Con Apple Developer Program (99 USD al año) dura un año y se puede publicar en la App Store.

## Probar contra el servidor local (solo compilación Debug)

    Lectometro.app/Contents/MacOS/Lectometro --base http://127.0.0.1:8791      # «--base produccion» regresa a la real
