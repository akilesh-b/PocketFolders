import Clutter from 'gi://Clutter';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

/**
 * Full-stage actor layer that owns all desktop folder widgets.
 */
export class DesktopGrid {
    constructor() {
        this.actor = new St.Widget({
            style_class: 'pocketfolders-layer',
            reactive: false,
            x_expand: true,
            y_expand: true,
            layout_manager: new Clutter.FixedLayout(),
        });
        Main.layoutManager.uiGroup.add_child(this.actor);
        this.actor.set_position(0, 0);
        this.actor.set_size(global.stage.width, global.stage.height);
        this._signals = [
            global.stage.connect('notify::width', () => this._resize()),
            global.stage.connect('notify::height', () => this._resize()),
        ];
    }

    add(widget) {
        this.actor.add_child(widget.actor);
    }

    clear() {
        this.actor.destroy_all_children();
    }

    destroy() {
        for (const id of this._signals)
            global.stage.disconnect(id);
        this.actor.destroy();
    }

    _resize() {
        this.actor.set_size(global.stage.width, global.stage.height);
    }
}
