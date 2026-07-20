import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

import {BACKUP_DIR, CONFIG_VERSION, DATA_FILE, EXTENSION_UUID} from './constants.js';

/**
 * Versioned JSON storage for folder configuration.
 */
export class Storage {
    constructor(logger) {
        this._logger = logger;
        this._directory = GLib.build_filenamev([GLib.get_user_config_dir(), 'gnome-shell', 'extensions', EXTENSION_UUID]);
        this._file = Gio.File.new_for_path(GLib.build_filenamev([this._directory, DATA_FILE]));
    }

    load() {
        this._ensureDirectory();
        if (!this._file.query_exists(null))
            return this._emptyDocument();

        try {
            const [, contents] = this._file.load_contents(null);
            const document = JSON.parse(new TextDecoder().decode(contents));
            return this._migrate(document);
        } catch (error) {
            this._logger.error('Failed to read folder configuration', error);
            this.backupCorruptFile();
            return this._emptyDocument();
        }
    }

    save(document) {
        this._ensureDirectory();
        const normalized = this._migrate(document);
        const bytes = new TextEncoder().encode(JSON.stringify(normalized, null, 2));
        this._file.replace_contents(bytes, null, false, Gio.FileCreateFlags.REPLACE_DESTINATION, null);
    }

    exportTo(path, document) {
        const file = Gio.File.new_for_path(path);
        const bytes = new TextEncoder().encode(JSON.stringify(this._migrate(document), null, 2));
        file.replace_contents(bytes, null, false, Gio.FileCreateFlags.REPLACE_DESTINATION, null);
    }

    importFrom(path) {
        const file = Gio.File.new_for_path(path);
        const [, contents] = file.load_contents(null);
        return this._migrate(JSON.parse(new TextDecoder().decode(contents)));
    }

    backupCorruptFile() {
        if (!this._file.query_exists(null))
            return;
        const backupDir = GLib.build_filenamev([this._directory, BACKUP_DIR]);
        GLib.mkdir_with_parents(backupDir, 0o700);
        const stamp = GLib.DateTime.new_now_local().format('%Y%m%d-%H%M%S');
        const target = Gio.File.new_for_path(GLib.build_filenamev([backupDir, `folders-corrupt-${stamp}.json`]));
        this._file.copy(target, Gio.FileCopyFlags.OVERWRITE, null, null);
    }

    _ensureDirectory() {
        GLib.mkdir_with_parents(this._directory, 0o700);
    }

    _emptyDocument() {
        return {version: CONFIG_VERSION, folders: []};
    }

    _migrate(document) {
        const source = document && typeof document === 'object' ? document : this._emptyDocument();
        const folders = Array.isArray(source.folders) ? source.folders : [];
        return {
            version: CONFIG_VERSION,
            folders: folders.map(folder => ({
                id: String(folder.id ?? ''),
                title: String(folder.title ?? 'Folder'),
                subtitle: String(folder.subtitle ?? ''),
                icon: String(folder.icon ?? 'folder-symbolic'),
                iconType: String(folder.iconType ?? (String(folder.icon ?? '').length <= 4 ? 'emoji' : 'system')),
                theme: String(folder.theme ?? 'material'),
                color: String(folder.color ?? '#3a5eb4'),
                position: {
                    x: Number(folder.position?.x ?? 120),
                    y: Number(folder.position?.y ?? 120),
                    monitor: Number(folder.position?.monitor ?? 0),
                },
                apps: Array.isArray(folder.apps) ? folder.apps.map(String) : [],
                sortMode: String(folder.sortMode ?? 'manual'),
                createdAt: String(folder.createdAt ?? new Date().toISOString()),
                updatedAt: String(folder.updatedAt ?? new Date().toISOString()),
            })).filter(folder => folder.id),
        };
    }
}
