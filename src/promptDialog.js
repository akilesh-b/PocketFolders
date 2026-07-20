import Clutter from 'gi://Clutter';
import St from 'gi://St';
import * as ModalDialog from 'resource:///org/gnome/shell/ui/modalDialog.js';

/**
 * Small accessible text prompt for rename/create flows inside GNOME Shell.
 */
export class TextPromptDialog extends ModalDialog.ModalDialog {
    constructor({title, initialText, onAccept}) {
        super({styleClass: 'pocketfolders-dialog'});
        this._onAccept = onAccept;

        const box = new St.BoxLayout({vertical: true, style: 'spacing: 12px; padding: 8px;'});
        box.add_child(new St.Label({text: title, style_class: 'pocketfolders-popup-title'}));
        this._entry = new St.Entry({
            text: initialText,
            can_focus: true,
            style_class: 'pocketfolders-search',
        });
        this._entry.clutter_text.set_selectable(true);
        this._entry.clutter_text.set_selection(0, initialText.length);
        this._entry.clutter_text.connect('activate', () => this._accept());
        box.add_child(this._entry);
        this.contentLayout.add_child(box);

        this.setButtons([
            {label: 'Cancel', action: () => this.close(), key: Clutter.KEY_Escape},
            {label: 'Save', action: () => this._accept(), default: true},
        ]);
    }

    open(timestamp) {
        super.open(timestamp);
        this._entry.grab_key_focus();
    }

    _accept() {
        const value = this._entry.get_text().trim();
        if (value)
            this._onAccept(value);
        this.close();
    }
}
