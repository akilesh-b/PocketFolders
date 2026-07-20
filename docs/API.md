# Internal API

## FolderModel

Represents one folder and owns folder-specific mutation methods: rename, position update, app add/remove, duplication, and JSON serialization.

## Storage

Reads, migrates, writes, imports, exports, and backs up JSON configuration.

## DesktopParser

Builds an application catalog from `Gio.AppInfo.get_all()`.

## FolderWidget

Desktop actor for one folder. Owns pointer and keyboard input for opening, context menu activation, hover motion, and drag movement.

## FolderPopup

Transient popup actor for application display, filtering, pagination, and launch actions.

## Launcher

Executes applications through `Gio.AppInfo.launch()` and records usage counts.
