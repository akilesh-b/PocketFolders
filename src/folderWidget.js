import Clutter from 'gi://Clutter';
import St from 'gi://St';

import {DragController} from './dragDrop.js';
import {appCountLabel} from './utils.js';

/**
 * Desktop actor representing one PocketFolders folder.
 */
export class FolderWidget {
    constructor({folder, iconManager, themeManager, animationEngine, configProvider, multiMonitor, onOpen, onMenu, onMoved}) {
        this.folder = folder;
        this._iconManager = iconManager;
        this._themeManager = themeManager;
        this._animationEngine = animationEngine;
        this._configProvider = configProvider;
        this._onOpen = onOpen;
        this._onMenu = onMenu;

        this.actor = new St.Button({
            style_class: this._themeManager.classForFolder(folder),
            can_focus: true,
            track_hover: true,
            x_expand: false,
            y_expand: false,
        });
        this.actor._delegate = this;
        this._build();
        this.actor.set_position(folder.position.x, folder.position.y);
        this._drag = new DragController(this.actor, folder, configProvider, multiMonitor, onMoved);
        this._signals = [
            this.actor.connect('clicked', () => this._onOpen(folder, this.actor)),
            this.actor.connect('button-press-event', (_, event) => {
                if (event.get_button() === Clutter.BUTTON_SECONDARY) {
                    this._onMenu(folder, this.actor);
                    return Clutter.EVENT_STOP;
                }
                return Clutter.EVENT_PROPAGATE;
            }),
            this.actor.connect('notify::hover', () => this._animationEngine.hover(this.actor, this.actor.hover)),
            this.actor.connect('key-press-event', (_, event) => this._onKeyPress(event)),
        ];
    }

    refresh() {
        this.actor.destroy_all_children();
        this._build();
    }

    destroy() {
        this._drag?.destroy();
        for (const id of this._signals)
            this.actor.disconnect(id);
        this.actor.destroy();
    }

    _build() {
        const config = this._configProvider();
        this.actor.style = this._themeManager.folderStyle(this.folder, config);

        const box = new St.BoxLayout({vertical: true, x_align: Clutter.ActorAlign.CENTER, y_align: Clutter.ActorAlign.CENTER});
        const surface = new St.Widget({
            style_class: 'pocketfolders-folder-surface',
            layout_manager: new Clutter.BinLayout(),
            style: this._themeManager.surfaceStyle(this.folder, config),
        });
        const icon = this._iconManager.createIcon(this.folder.icon, this.folder.iconType, Math.round(config.iconSize * 0.74));
        surface.add_child(icon);

        const badge = new St.Label({
            text: appCountLabel(this.folder.apps.length),
            style_class: 'pocketfolders-folder-badge',
            x_align: Clutter.ActorAlign.END,
            y_align: Clutter.ActorAlign.START,
        });
        surface.add_child(badge);

        const title = new St.Label({text: this.folder.title, style_class: 'pocketfolders-folder-title'});
        box.add_child(surface);
        box.add_child(title);
        this.actor.child = box;
    }

    _onKeyPress(event) {
        const symbol = event.get_key_symbol();
        if (symbol === Clutter.KEY_Return || symbol === Clutter.KEY_space) {
            this._onOpen(this.folder, this.actor);
            return Clutter.EVENT_STOP;
        }
        if (symbol === Clutter.KEY_Menu) {
            this._onMenu(this.folder, this.actor);
            return Clutter.EVENT_STOP;
        }
        return Clutter.EVENT_PROPAGATE;
    }
}
