#!/bin/sh
# Compila Lectómetro y lo instala en ~/Applications con sus widgets. No necesita cuenta de Apple.
set -e
cd "$(dirname "$0")"
OUT="$HOME/Library/Caches/Lectometro-compilacion"
echo "Compilando…"
nice -n 10 xcodebuild -project Lectometro.xcodeproj -scheme Lectometro -configuration Release -destination 'generic/platform=macOS' \
  -derivedDataPath "$OUT" ARCHS="$(uname -m)" CODE_SIGN_IDENTITY=- CODE_SIGN_STYLE=Manual -quiet build
mkdir -p "$HOME/Applications"
pkill -TERM -f "$HOME/Applications/Lectometro.app/Contents/MacOS/" 2>/dev/null && sleep 1 || true
ditto "$OUT/Build/Products/Release/Lectometro.app" "$HOME/Applications/Lectometro.app"
open "$HOME/Applications/Lectometro.app"
echo "Listo. Inicia sesión y agrega los widgets: clic derecho en el escritorio → Editar widgets → Lectómetro."
