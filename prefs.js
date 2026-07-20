import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk';

import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

const SCHEMA_ID = 'org.gnome.shell.extensions.pocketfolders';

/**
 * Preferences entry point shown by GNOME Extensions.
 */
export default class PocketFoldersPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings(SCHEMA_ID);
        window.title = 'PocketFolders';
        window.set_default_size(720, 620);

        const page = new Adw.PreferencesPage({
            title: 'PocketFolders',
            icon_name: 'folder-symbolic',
        });

        page.add(this._appearanceGroup(settings));
        page.add(this._layoutGroup(settings));
        page.add(this._backupGroup(settings));
        window.add(page);
    }

    _appearanceGroup(settings) {
        const group = new Adw.PreferencesGroup({title: 'Appearance'});

        const theme = new Adw.ComboRow({
            title: 'Theme',
            subtitle: 'Controls the popup and folder surface treatment.',
            model: Gtk.StringList.new(['System', 'Light', 'Dark', 'Glass', 'Minimal', 'Compact', 'Modern', 'Material You']),
        });
        theme.set_selected(this._themeToIndex(settings.get_string('theme')));
        theme.connect('notify::selected', row => settings.set_string('theme', this._indexToTheme(row.selected)));
        group.add(theme);

        group.add(this._spinRow('Corner radius', 'corner-radius', settings, 4, 36, 1));
        group.add(this._spinRow('Transparency', 'transparency', settings, 0, 60, 1));
        group.add(this._spinRow('Shadow intensity', 'shadow-intensity', settings, 0, 100, 1));
        group.add(this._spinRow('Animation speed', 'animation-speed', settings, 0, 200, 5));
        return group;
    }

    _layoutGroup(settings) {
        const group = new Adw.PreferencesGroup({title: 'Layout'});
        group.add(this._spinRow('Folder size', 'folder-size', settings, 56, 128, 4));
        group.add(this._spinRow('Popup width', 'popup-width', settings, 280, 920, 20));
        group.add(this._spinRow('Popup height', 'popup-height', settings, 260, 820, 20));
        group.add(this._spinRow('Grid columns', 'grid-columns', settings, 3, 6, 1));
        group.add(this._spinRow('Icon size', 'icon-size', settings, 32, 96, 4));
        group.add(this._switchRow('Snap folders to grid', 'snap-to-grid', settings));
        return group;
    }

    _backupGroup(settings) {
        const group = new Adw.PreferencesGroup({title: 'Data'});
        const row = new Adw.ActionRow({
            title: 'Configuration location',
            subtitle: 'Folder data is stored as versioned JSON in your user configuration directory.',
        });
        const button = new Gtk.Button({label: 'Reset Settings'});
        button.add_css_class('destructive-action');
        button.connect('clicked', () => {
            for (const key of settings.settings_schema.list_keys())
                settings.reset(key);
        });
        row.add_suffix(button);
        group.add(row);
        return group;
    }

    _spinRow(title, key, settings, min, max, step) {
        const row = new Adw.ActionRow({title});
        const adjustment = new Gtk.Adjustment({
            lower: min,
            upper: max,
            step_increment: step,
            page_increment: step * 5,
            value: settings.get_int(key),
        });
        const spin = new Gtk.SpinButton({adjustment, numeric: true, valign: Gtk.Align.CENTER});
        spin.connect('value-changed', widget => settings.set_int(key, widget.get_value_as_int()));
        row.add_suffix(spin);
        row.activatable_widget = spin;
        return row;
    }

    _switchRow(title, key, settings) {
        const row = new Adw.ActionRow({title});
        const toggle = new Gtk.Switch({active: settings.get_boolean(key), valign: Gtk.Align.CENTER});
        settings.bind(key, toggle, 'active', Gio.SettingsBindFlags.DEFAULT);
        row.add_suffix(toggle);
        row.activatable_widget = toggle;
        return row;
    }

    _themeToIndex(theme) {
        return ['system', 'light', 'dark', 'glass', 'minimal', 'compact', 'modern', 'material-you'].indexOf(theme);
    }

    _indexToTheme(index) {
        return ['system', 'light', 'dark', 'glass', 'minimal', 'compact', 'modern', 'material-you'][index] ?? 'system';
    }
}
