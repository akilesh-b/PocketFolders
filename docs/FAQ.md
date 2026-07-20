# FAQ

## Where are folders stored?

`~/.config/gnome-shell/extensions/pocketfolders@akilesh.local/folders.json`

## Does it support Flatpak and Snap?

Yes, when those applications expose desktop entries through the desktop application database. PocketFolders uses `Gio.AppInfo`, the same GNOME-level application abstraction used across the desktop.

## Does it work on Wayland?

Yes. PocketFolders renders inside GNOME Shell and does not depend on X11-only desktop windows.

## Why is there a panel icon?

The panel menu provides a reliable Shell-native entry point for creating folders and refreshing the application index.
