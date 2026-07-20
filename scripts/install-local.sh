#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
UUID="pocketfolders@akilesh.local"
TARGET="$HOME/.local/share/gnome-shell/extensions/$UUID"

rm -rf "$TARGET"
mkdir -p "$TARGET"
cp -R "$ROOT"/extension.js "$ROOT"/prefs.js "$ROOT"/metadata.json "$ROOT"/style.css "$ROOT"/src "$ROOT"/schemas "$ROOT"/assets "$TARGET"/
glib-compile-schemas "$TARGET/schemas"
printf 'Installed %s\nRestart GNOME Shell or log out and back in, then enable with: gnome-extensions enable %s\n' "$TARGET" "$UUID"
