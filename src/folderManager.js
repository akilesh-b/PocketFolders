import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

import {AnimationEngine} from './animationEngine.js';
import {Config} from './config.js';
import {CONFIG_VERSION, EVENTS} from './constants.js';
import {DesktopGrid} from './desktopGrid.js';
import {DesktopParser} from './desktopParser.js';
import {EventBus} from './eventBus.js';
import {FolderCollection} from './folderModel.js';
import {FolderPopup} from './folderPopup.js';
import {FolderWidget} from './folderWidget.js';
import {IconManager} from './iconManager.js';
import {Launcher} from './launcher.js';
import {MultiMonitor} from './multiMonitor.js';
import {PopupAnimation} from './popupAnimation.js';
import {SearchIndex} from './search.js';
import {SettingsManager} from './settingsManager.js';
import {Storage} from './storage.js';
import {ThemeManager} from './themeManager.js';
import {WindowManager} from './windowManager.js';
import {TextPromptDialog} from './promptDialog.js';

/**
 * Composition root for the extension.
 */
export class PocketFoldersController {
    constructor(extension, logger) {
        this._extension = extension;
        this._logger = logger;
        this._eventBus = new EventBus();
        this._storage = new Storage(logger);
        this._config = new Config(extension);
        this._settings = new SettingsManager(this._config, this._eventBus);
        this._desktopParser = new DesktopParser(logger);
        this._search = new SearchIndex();
        this._iconManager = new IconManager();
        this._themeManager = new ThemeManager();
        this._multiMonitor = new MultiMonitor();
        this._animationEngine = new AnimationEngine(() => this._settings.get());
        this._popupAnimation = new PopupAnimation(this._animationEngine);
        this._windowManager = new WindowManager();
        this._launcher = new Launcher(logger, this._eventBus);
        this._widgets = new Map();
        this._disconnectors = [];
        this._indicator = null;
        this._grid = null;
        this._folders = null;
    }

    enable() {
        this._settings.enable();
        this._desktopParser.refresh();
        this._search.rebuild(this._desktopParser.all());
        const document = this._storage.load();
        this._folders = new FolderCollection(document.folders);
        this._ensureStarterFolder();
        this._grid = new DesktopGrid();
        this._buildIndicator();
        this._render();
        this._disconnectors.push(this._eventBus.on(EVENTS.SETTINGS_CHANGED, () => this._refreshWidgets()));
        this._logger.info('PocketFolders enabled');
    }

    disable() {
        this._save();
        this._windowManager.destroy();
        for (const widget of this._widgets.values())
            widget.destroy();
        this._widgets.clear();
        this._grid?.destroy();
        this._grid = null;
        this._indicator?.destroy();
        this._indicator = null;
        for (const disconnect of this._disconnectors)
            disconnect();
        this._disconnectors = [];
        this._settings.disable();
        this._eventBus.clear();
        this._logger.info('PocketFolders disabled');
    }

    _ensureStarterFolder() {
        if (this._folders.all().length > 0)
            return;
        const folder = this._folders.create("Apps");
        folder.icon = "folder-symbolic";
        folder.iconType = "system";
        folder.position = {x: 120, y: 120, monitor: global.display.get_primary_monitor()};
        for (const app of this._desktopParser.all().slice(0, 9))
            folder.addApp(app.id);
        this._save();
    }

    _buildIndicator() {
        this._indicator = new PanelMenu.Button(0.0, 'PocketFolders');
        this._indicator.add_child(new St.Icon({icon_name: 'folder-symbolic', style_class: 'system-status-icon'}));
        this._indicator.menu.addAction('Create Folder', () => this._promptCreateFolder());
        this._indicator.menu.addAction('Refresh Applications', () => {
            this._desktopParser.refresh();
            this._search.rebuild(this._desktopParser.all());
            Main.notify('PocketFolders', `Indexed ${this._desktopParser.all().length} applications`);
        });
        this._indicator.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
        this._indicator.menu.addAction('Open Preferences', () => this._extension.openPreferences());
        Main.panel.addToStatusArea('pocketfolders', this._indicator);
    }

    _render() {
        for (const widget of this._widgets.values())
            widget.destroy();
        this._widgets.clear();

        for (const folder of this._folders.all()) {
            const widget = new FolderWidget({
                folder,
                iconManager: this._iconManager,
                themeManager: this._themeManager,
                animationEngine: this._animationEngine,
                configProvider: () => this._settings.get(),
                multiMonitor: this._multiMonitor,
                onOpen: this._openFolder.bind(this),
                onMenu: this._showFolderMenu.bind(this),
                onMoved: this._moveFolder.bind(this),
            });
            this._widgets.set(folder.id, widget);
            this._grid.add(widget);
        }
    }

    _refreshWidgets() {
        for (const widget of this._widgets.values())
            widget.refresh();
    }

    _openFolder(folder, sourceActor) {
        this._windowManager.setPopup(new FolderPopup({
            folder,
            sourceActor,
            appCatalog: this._desktopParser,
            launcher: this._launcher,
            iconManager: this._iconManager,
            themeManager: this._themeManager,
            animation: this._popupAnimation,
            configProvider: () => this._settings.get(),
            multiMonitor: this._multiMonitor,
        }));
    }

    _showFolderMenu(folder, sourceActor) {
        const menu = new PopupMenu.PopupMenu(sourceActor, 0.5, St.Side.TOP);
        menu.actor.add_style_class_name('pocketfolders-menu');
        Main.uiGroup.add_child(menu.actor);
        menu.addAction('Rename', () => this._promptRename(folder));
        menu.addAction('Duplicate', () => {
            this._folders.duplicate(folder.id);
            this._save();
            this._render();
        });
        menu.addAction('Delete', () => {
            this._folders.delete(folder.id);
            this._save();
            this._render();
        });
        menu.addAction('Add First Applications', () => {
            for (const app of this._desktopParser.all().slice(0, 9))
                folder.addApp(app.id);
            this._save();
            this._refreshWidgets();
        });
        menu.addAction('Statistics', () => Main.notify('PocketFolders', `${folder.title}: ${folder.apps.length} apps`));
        menu.open();
        menu.connect('open-state-changed', (_, open) => {
            if (!open)
                menu.destroy();
        });
    }

    _promptCreateFolder() {
        new TextPromptDialog({
            title: 'Create Folder',
            initialText: 'New Folder',
            onAccept: title => {
                const folder = this._folders.create(title);
                for (const app of this._desktopParser.all().slice(0, 4))
                    folder.addApp(app.id);
                this._save();
                this._render();
            },
        }).open(global.get_current_time());
    }

    _promptRename(folder) {
        new TextPromptDialog({
            title: 'Rename Folder',
            initialText: folder.title,
            onAccept: title => {
                folder.rename(title);
                this._save();
                this._refreshWidgets();
            },
        }).open(global.get_current_time());
    }

    _moveFolder(folder, point) {
        folder.setPosition(point);
        this._save();
        this._eventBus.emit(EVENTS.FOLDER_MOVED, {folderId: folder.id, point});
    }

    _save() {
        if (!this._folders)
            return;
        this._storage.save({version: CONFIG_VERSION, folders: this._folders.toJSON()});
        this._eventBus.emit(EVENTS.FOLDERS_CHANGED, this._folders.all());
    }
}
