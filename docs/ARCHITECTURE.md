# Architecture

PocketFolders is a GNOME Shell extension built around explicit ownership boundaries. `folderManager.js` is the composition root; individual modules handle storage, application discovery, rendering, animation, settings, and launching.

## Module Map

```text
extension.js
  └── PocketFoldersController
      ├── Storage
      ├── FolderCollection / FolderModel
      ├── DesktopParser
      ├── DesktopGrid
      │   └── FolderWidget
      │       └── DragController
      ├── FolderPopup
      ├── Launcher
      ├── SettingsManager / Config
      ├── ThemeManager
      ├── IconManager
      ├── AnimationEngine / PopupAnimation
      └── EventBus
```

## Data Flow

```text
GSettings ──> Config ──> SettingsManager ──> EventBus ──> Widgets refresh

folders.json ──> Storage ──> FolderCollection ──> FolderWidget / FolderPopup

Gio.AppInfo ──> DesktopParser ──> FolderPopup ──> Launcher
```

## Lifecycle

1. `extension.js` constructs `PocketFoldersController`.
2. The controller loads settings, indexes applications, loads JSON folder data, creates the desktop layer, and renders folder actors.
3. User interactions mutate `FolderModel` instances.
4. Mutations are saved immediately through `Storage`.
5. `disable()` closes transient UI, destroys actors, disconnects signals, and flushes state.

## Persistence

The storage document is versioned. `Storage._migrate()` normalizes imported or older data into the current schema. Invalid JSON is copied into a timestamped backup before a clean document is returned.

## Rendering

Desktop folders are `St.Button` actors inside a full-stage fixed-layout layer. Popups are transient `St.Widget` actors in `Main.uiGroup`. This avoids Mutter windows and keeps animation inside Shell's compositor.

## Accessibility

Folder actors and app buttons are focusable. Enter and Space open folders. Escape closes popups. Page Up, Page Down, Left, and Right move through popup pages.
