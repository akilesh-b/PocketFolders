#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
UUID="pocketfolders@akilesh.local"
DIST="$ROOT/dist"
BUILD="$DIST/$UUID"

rm -rf "$DIST"
mkdir -p "$BUILD"

cp -R "$ROOT"/extension.js "$ROOT"/prefs.js "$ROOT"/metadata.json "$ROOT"/style.css "$ROOT"/src "$ROOT"/schemas "$ROOT"/assets "$BUILD"/

if command -v glib-compile-schemas >/dev/null 2>&1; then
  glib-compile-schemas "$BUILD/schemas"
fi

cd "$DIST"
zip -qr "$UUID.zip" "$UUID"
printf '%s\n' "$DIST/$UUID.zip"
