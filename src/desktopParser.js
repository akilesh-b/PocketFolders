import Gio from 'gi://Gio';

/**
 * Application metadata extracted from Gio.AppInfo.
 */
export class DesktopApp {
    constructor(appInfo) {
        this.id = appInfo.get_id();
        this.name = appInfo.get_name() || this.id;
        this.description = appInfo.get_description() || '';
        this.executable = appInfo.get_executable() || '';
        this.icon = appInfo.get_icon();
        this.categories = [];
        this.keywords = [];
        this.startupWMClass = '';
        this.appInfo = appInfo;
    }
}

/**
 * Discovers desktop applications through Gio, covering native, Flatpak, Snap,
 * AppImage launchers, and user desktop files registered with the desktop DB.
 */
export class DesktopParser {
    constructor(logger) {
        this._logger = logger;
        this._apps = new Map();
    }

    refresh() {
        this._apps.clear();
        for (const appInfo of Gio.AppInfo.get_all()) {
            try {
                if (!appInfo.should_show())
                    continue;
                const app = new DesktopApp(appInfo);
                if (app.id)
                    this._apps.set(app.id, app);
            } catch (error) {
                this._logger.warn('Skipping unreadable application entry', {message: error.message});
            }
        }
        return this.all();
    }

    all() {
        return [...this._apps.values()].sort((a, b) => a.name.localeCompare(b.name));
    }

    get(id) {
        return this._apps.get(id) ?? null;
    }

    has(id) {
        return this._apps.has(id);
    }
}
