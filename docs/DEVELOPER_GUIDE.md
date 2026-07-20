# Developer Guide

## Requirements

- GNOME Shell 46 or 47
- GJS
- `glib-compile-schemas`
- Node.js 22 for repository tests and linting

## Common Commands

```bash
npm install
npm run lint
npm test
npm run validate
bash scripts/install-local.sh
```

## Extension Debugging

Use Looking Glass and journal logs:

```bash
journalctl --user -f /usr/bin/gnome-shell
```

Enable development logging from Looking Glass:

```js
globalThis.pocketFoldersDebug = true
```

## Coding Rules

- Keep Shell actor ownership explicit.
- Disconnect every signal you connect.
- Save through `Storage`; do not write configuration directly from UI modules.
- Keep app launching inside `Launcher`.
- Keep settings reads inside `Config` and `SettingsManager`.
- Avoid synchronous work inside animation or pointer-motion paths.

## Release Checklist

1. Update `metadata.json` and `package.json` versions.
2. Update `CHANGELOG.md`.
3. Run `npm run validate`.
4. Run `npm run package`.
5. Install the generated zip on GNOME 46 and GNOME 47.
