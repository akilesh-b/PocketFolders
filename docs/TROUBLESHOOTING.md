# Troubleshooting

## Extension Does Not Appear

Run:

```bash
gnome-extensions list | grep pocketfolders
gnome-extensions enable pocketfolders@akilesh.local
```

If it still does not appear, log out and back in so GNOME Shell reloads extension metadata and compiled schemas.

## Schema Errors

Run:

```bash
glib-compile-schemas schemas
```

from the project root. For installed copies, run it inside `~/.local/share/gnome-shell/extensions/pocketfolders@akilesh.local/schemas`.

## Logs

```bash
journalctl --user -f /usr/bin/gnome-shell
```

## Reset Data

Disable the extension, move the data file aside, then enable it again:

```bash
mv ~/.config/gnome-shell/extensions/pocketfolders@akilesh.local/folders.json ~/.config/gnome-shell/extensions/pocketfolders@akilesh.local/folders.json.bak
```
