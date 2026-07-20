#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

test -f metadata.json
test -f extension.js
test -f prefs.js
test -f schemas/org.gnome.shell.extensions.pocketfolders.gschema.xml

if command -v glib-compile-schemas >/dev/null 2>&1; then
  glib-compile-schemas --strict schemas
fi


npm test
