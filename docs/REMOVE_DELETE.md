# Remove / Delete Operation

This document explains how PocketFolders handles folder removal and deletion.

## User experience

- Users delete folders from the right-click menu on a desktop folder actor.
- Selecting **Delete** removes the folder from the in-memory collection, saves the updated state, and re-renders the desktop.
- There is no built-in undo or confirmation dialog in the current implementation.

## Code path

- `src/folderManager.js`
  - The folder context menu is created in `_showFolderMenu()`.
  - The `Delete` menu action calls `this._folders.delete(folder.id)`, then `_save()` and `_render()`.

- `src/folderModel.js`
  - `FolderCollection.delete(id)` removes the folder with the matching `id` from the internal list.
  - It returns `true` if a folder was removed, or `false` if no matching folder was found.

## Persistence

- The current folder state is written to the extension data file by `Storage` when `_save()` runs.
- The stored data file is typically located at:

  `~/.config/gnome-shell/extensions/pocketfolders@akilesh.local/folders.json`

- Deleting a folder updates the persisted JSON so the folder remains removed after restarting GNOME Shell.

## App removal from a folder

- Individual apps can also be removed from a folder using `FolderModel.removeApp(appId)`.
- This operation filters the folder's `apps` array to exclude the specified app and updates the folder timestamp.
- Removing an app does not delete the folder itself.

## Notes

- Deleting a folder does not uninstall or remove the underlying applications from the system.
- It only removes the folder container and its app list from PocketFolders state.
