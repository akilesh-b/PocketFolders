import Gio from 'gi://Gio';
import St from 'gi://St';

/**
 * Creates Shell icons from system names, Gio icons, emoji, or custom files.
 */
export class IconManager {
    createIcon(icon, type, size) {
        if (type === 'emoji')
            return new St.Label({text: icon, style: `font-size: ${Math.round(size * 0.72)}px;`});

        if (type === 'file') {
            const fileIcon = new Gio.FileIcon({file: Gio.File.new_for_path(icon)});
            return new St.Icon({gicon: fileIcon, icon_size: size});
        }

        if (icon instanceof Gio.Icon)
            return new St.Icon({gicon: icon, icon_size: size});

        return new St.Icon({icon_name: String(icon || 'folder-symbolic'), icon_size: size});
    }
}
