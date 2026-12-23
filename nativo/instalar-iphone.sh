#!/bin/sh
# Compila Lectómetro y lo instala en tu iPhone con sus widgets.
# Antes: 1) agrega tu Apple ID en Xcode → Settings → Accounts  2) conecta el iPhone y toca «Confiar».
# Con Apple ID gratuito la app dura 7 días: vuelve a correr este archivo para renovarla (no pierdes nada).
cd "$(dirname "$0")" || exit 1
TMP="$(mktemp -d)"; OUT="$HOME/Library/Caches/Lectometro-iphone"

EQUIPO="${EQUIPO:-$(defaults export com.apple.dt.Xcode - 2>/dev/null | python3 -c '
import plistlib, sys
try: d = plistlib.loads(sys.stdin.buffer.read())
except Exception: d = {}
ts = [t for l in (d.get("IDEProvisioningTeamByIdentifier") or {}).values() for t in l if t.get("teamID")]
ts.sort(key=lambda t: bool(t.get("isFreeProvisioningTeam")))  # primero una cuenta de desarrollador, si hay
print(ts[0]["teamID"] if ts else "")')}"
[ -n "$EQUIPO" ] || { echo "Falta tu Apple ID: en Xcode abre Settings → Accounts, toca + y entra con tu cuenta. Luego corre esto otra vez."; exit 1; }

xcrun devicectl list devices --json-output "$TMP/d.json" >/dev/null 2>&1
IPHONE="$(python3 - "$TMP/d.json" <<'PY'
import json, sys
try: ds = json.load(open(sys.argv[1]))["result"]["devices"]
except Exception: ds = []
ds = [x for x in ds if x.get("hardwareProperties", {}).get("reality") == "physical" and x["hardwareProperties"].get("platform") == "iOS"]
ds.sort(key=lambda x: x.get("connectionProperties", {}).get("tunnelState") == "unavailable")
if ds: print(ds[0]["hardwareProperties"]["udid"], ds[0]["deviceProperties"].get("developerModeStatus", ""))
PY
)"
[ -n "$IPHONE" ] || { echo "No veo tu iPhone: conéctalo con el cable, desbloquéalo y toca «Confiar en esta computadora»."; exit 1; }
case "$IPHONE" in *disabled) echo "Activa el modo desarrollador en el iPhone: Configuración → Privacidad y seguridad → Modo desarrollador. Se reinicia; luego corre esto otra vez."; exit 1;; esac
UDID="${IPHONE%% *}"

echo "Compilando para tu iPhone… (unos minutos la primera vez)"
nice -n 10 xcodebuild -project Lectometro.xcodeproj -scheme Lectometro -configuration Release -destination "id=$UDID" -derivedDataPath "$OUT" \
  DEVELOPMENT_TEAM="$EQUIPO" -allowProvisioningUpdates -allowProvisioningDeviceRegistration -quiet build >"$TMP/log" 2>&1 || {
  echo "No se pudo compilar:"; grep -E "error:" "$TMP/log" | sort -u | head -6; echo "Detalle: $TMP/log"; exit 1; }
xcrun devicectl device install app --device "$UDID" "$OUT/Build/Products/Release-iphoneos/Lectometro.app" >"$TMP/log" 2>&1 || { echo "No se pudo instalar:"; tail -5 "$TMP/log"; exit 1; }
echo "Listo. En el iPhone: abre Lectómetro e inicia sesión."
echo "Si dice «Desarrollador no confiable»: Configuración → General → VPN y gestión de dispositivos → tu Apple ID → Confiar."
echo "Widgets: mantén presionada la pantalla de inicio → Editar → Agregar widget → Lectómetro."
