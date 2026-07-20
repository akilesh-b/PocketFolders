# PocketFolders

Android-style application folders for GNOME Desktop.

PocketFolders places movable, persistent application folders directly on the GNOME desktop. Clicking a folder opens an animated rounded popup with an application grid, search, pagination, keyboard dismissal, and launch actions.

## Target

- Ubuntu 24.04+
- GNOME Shell 46 and 47
- Wayland and X11

## Current 1.0 Features

- Desktop folder actors with persistent positions
- Create, rename, duplicate, and delete folders
- Automatic application discovery through `Gio.AppInfo`
- Native, Flatpak, Snap, AppImage, and user desktop file support when registered with the desktop database
- Android-style popup with rounded corners, elevation, opacity and scale animation
- App launching, middle-click launch, right-click app menu, and terminal launch action
- Folder right-click menu with statistics and quick app population
- Snap-to-grid movement and multi-monitor clamping
- Versioned JSON storage with migration and corrupt-file backup
- GTK4/libadwaita preferences
- GSettings schema
- Extension package script, validation script, tests, and GitHub Actions CI

## Install Locally

```bash
cd PocketFolders
bash scripts/install-local.sh
gnome-extensions enable pocketfolders@akilesh.local
```

Restart GNOME Shell or log out and back in after first install so Shell loads the compiled schema and extension files.

## Package

```bash
cd PocketFolders
npm install
npm run validate
npm run package
```

The packaged extension zip is written to `dist/pocketfolders@akilesh.local.zip`.

## Data Format

Folder data is stored in:

```text
~/.config/gnome-shell/extensions/pocketfolders@akilesh.local/folders.json
```

Example:

```json
{
  "version": 1,
  "folders": [
    {
      "id": "ai",
      "title": "AI",
      "icon": "🤖",
      "iconType": "emoji",
      "theme": "material",
      "position": {"x": 350, "y": 210, "monitor": 0},
      "apps": ["code.desktop", "firefox.desktop"]
    }
  ]
}
```

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/DEVELOPER_GUIDE.md](docs/DEVELOPER_GUIDE.md).

## License

Apache-2.0. See [LICENSE](LICENSE).
