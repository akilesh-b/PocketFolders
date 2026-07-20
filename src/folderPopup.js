import Clutter from 'gi://Clutter';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

/**
 * Android-style folder popup with paginated app grid and keyboard search.
 */
export class FolderPopup {
    constructor({folder, sourceActor, appCatalog, launcher, iconManager, themeManager, animation, configProvider, multiMonitor}) {
        this._folder = folder;
        this._sourceActor = sourceActor;
        this._appCatalog = appCatalog;
        this._launcher = launcher;
        this._iconManager = iconManager;
        this._themeManager = themeManager;
        this._animation = animation;
        this._configProvider = configProvider;
        this._multiMonitor = multiMonitor;
        this._page = 0;
        this._query = '';
        this._signals = [];
        this.actor = null;
        this._outsideCapture = null;
    }

    open() {
        this.actor = new St.Widget({
            style_class: 'pocketfolders-popup',
            reactive: true,
            can_focus: true,
            layout_manager: new Clutter.BoxLayout({orientation: Clutter.Orientation.VERTICAL, spacing: 12}),
            style: this._themeManager.popupStyle(this._configProvider()),
        });
        this.actor._delegate = this;
        this._build();
        this._position();
        Main.uiGroup.add_child(this.actor);
        this.actor.grab_key_focus();
        this._signals.push(this.actor.connect('key-press-event', (_, event) => this._onKeyPress(event)));
        this._outsideCapture = global.stage.connect('captured-event', (_, event) => this._onCapturedEvent(event));
        this._animation.open(this.actor);
    }

    close() {
        if (!this.actor)
            return;
        const actor = this.actor;
        this.actor = null;
        if (this._outsideCapture) {
            global.stage.disconnect(this._outsideCapture);
            this._outsideCapture = null;
        }
        for (const id of this._signals)
            actor.disconnect(id);
        this._signals = [];
        this._animation.close(actor, () => actor.destroy());
    }

    _build() {
        this.actor.destroy_all_children();
        const config = this._configProvider();

        const header = new St.BoxLayout({vertical: true});
        header.add_child(new St.Label({text: this._folder.title, style_class: 'pocketfolders-popup-title'}));
        header.add_child(new St.Label({
            text: `${this._folder.apps.length} applications`,
            style_class: 'pocketfolders-popup-subtitle',
        }));
        this.actor.add_child(header);

        this._search = new St.Entry({
            hint_text: 'Search',
            style_class: 'pocketfolders-search',
            can_focus: true,
        });
        this._search.get_clutter_text().connect('text-changed', entry => {
            this._query = entry.get_text();
            this._page = 0;
            this._build();
            this._search.set_text(this._query);
            this._search.grab_key_focus();
        });
        this._search.set_text(this._query);
        this.actor.add_child(this._search);

        const apps = this._filteredApps();
        const columns = config.gridColumns;
        const rows = Math.max(1, Math.floor((config.popupHeight - 150) / (config.iconSize + 44)));
        const pageSize = columns * rows;
        const pageCount = Math.max(1, Math.ceil(apps.length / pageSize));
        this._page = Math.min(this._page, pageCount - 1);
        const visible = apps.slice(this._page * pageSize, (this._page + 1) * pageSize);

        const grid = new St.Widget({
            x_expand: true,
            y_expand: true,
            layout_manager: new Clutter.GridLayout({column_spacing: 8, row_spacing: 8}),
        });
        const layout = grid.layout_manager;
        visible.forEach((app, index) => {
            layout.attach(this._appButton(app), index % columns, Math.floor(index / columns), 1, 1);
        });
        this.actor.add_child(grid);
        this.actor.add_child(this._pager(pageCount));
    }

    _filteredApps() {
        const ids = new Set(this._folder.apps);
        const apps = [...ids].map(id => this._appCatalog.get(id)).filter(Boolean);
        const query = this._query.trim().toLowerCase();
        if (!query)
            return apps;
        return apps.filter(app => `${app.name} ${app.description} ${app.executable}`.toLowerCase().includes(query));
    }

    _appButton(app) {
        const config = this._configProvider();
        const button = new St.Button({
            style_class: 'pocketfolders-app-button',
            can_focus: true,
            track_hover: true,
        });
        const box = new St.BoxLayout({vertical: true, x_align: Clutter.ActorAlign.CENTER});
        box.add_child(this._iconManager.createIcon(app.icon, 'gicon', config.iconSize));
        box.add_child(new St.Label({text: app.name, style_class: 'pocketfolders-app-label'}));
        button.child = box;
        button.connect('clicked', () => {
            this._launcher.launch(app);
            this.close();
        });
        button.connect('button-press-event', (_, event) => {
            if (event.get_button() === Clutter.BUTTON_MIDDLE) {
                this._launcher.launch(app, {newInstance: true});
                return Clutter.EVENT_STOP;
            }
            if (event.get_button() === Clutter.BUTTON_SECONDARY) {
                this._showAppMenu(app, button);
                return Clutter.EVENT_STOP;
            }
            return Clutter.EVENT_PROPAGATE;
        });
        return button;
    }

    _pager(pageCount) {
        const box = new St.BoxLayout({x_align: Clutter.ActorAlign.CENTER, style: 'spacing: 6px;'});
        for (let i = 0; i < pageCount; i++) {
            const dot = new St.Button({
                style_class: i === this._page ? 'pocketfolders-page-dot pocketfolders-page-dot-active' : 'pocketfolders-page-dot',
                can_focus: true,
            });
            dot.connect('clicked', () => {
                this._page = i;
                this._build();
            });
            box.add_child(dot);
        }
        return box;
    }

    _position() {
        const config = this._configProvider();
        const [stageX, stageY] = this._sourceActor.get_transformed_position();
        const point = this._multiMonitor.clampPoint({
            x: stageX,
            y: stageY + this._sourceActor.height + 12,
            monitor: this._folder.position.monitor,
        }, config.popupWidth, config.popupHeight);
        this.actor.set_position(point.x, point.y);
    }

    _onKeyPress(event) {
        const symbol = event.get_key_symbol();
        if (symbol === Clutter.KEY_Escape) {
            this.close();
            return Clutter.EVENT_STOP;
        }
        if (symbol === Clutter.KEY_Page_Down || symbol === Clutter.KEY_Right) {
            this._page++;
            this._build();
            return Clutter.EVENT_STOP;
        }
        if (symbol === Clutter.KEY_Page_Up || symbol === Clutter.KEY_Left) {
            this._page = Math.max(0, this._page - 1);
            this._build();
            return Clutter.EVENT_STOP;
        }
        return Clutter.EVENT_PROPAGATE;
    }

    _onCapturedEvent(event) {
        if (!this.actor || event.type() !== Clutter.EventType.BUTTON_PRESS)
            return Clutter.EVENT_PROPAGATE;
        const [x, y] = event.get_coords();
        const [actorX, actorY] = this.actor.get_transformed_position();
        if (x < actorX || y < actorY || x > actorX + this.actor.width || y > actorY + this.actor.height)
            this.close();
        return Clutter.EVENT_PROPAGATE;
    }

    _showAppMenu(app, sourceActor) {
        const menu = new PopupMenu.PopupMenu(sourceActor, 0.5, St.Side.TOP);
        menu.actor.add_style_class_name('pocketfolders-menu');
        Main.uiGroup.add_child(menu.actor);
        menu.addAction('Launch', () => this._launcher.launch(app));
        menu.addAction('Run in Terminal', () => this._launcher.launch(app, {terminal: true}));
        menu.addAction('Properties', () => Main.notify('PocketFolders', `${app.name}\n${app.description || app.executable}`));
        menu.open();
        menu.connect('open-state-changed', (_, open) => {
            if (!open)
                menu.destroy();
        });
    }
}
