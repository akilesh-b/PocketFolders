import GLib from 'gi://GLib';

import {SORT_MODES} from './constants.js';
import {clone, slugify} from './utils.js';

/**
 * Immutable-ish folder record with controlled mutation helpers.
 */
export class FolderModel {
    constructor(data) {
        this.id = data.id || slugify(data.title);
        this.title = data.title || 'Folder';
        this.subtitle = data.subtitle || '';
        this.icon = data.icon || 'folder-symbolic';
        this.iconType = data.iconType || 'system';
        this.theme = data.theme || 'material';
        this.color = data.color || '#3a5eb4';
        this.position = {
            x: Number(data.position?.x ?? 120),
            y: Number(data.position?.y ?? 120),
            monitor: Number(data.position?.monitor ?? 0),
        };
        this.apps = Array.isArray(data.apps) ? [...new Set(data.apps.map(String))] : [];
        this.sortMode = data.sortMode || SORT_MODES.MANUAL;
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || this.createdAt;
    }

    rename(title) {
        this.title = title.trim() || this.title;
        this.touch();
    }

    setPosition(position) {
        this.position = {
            x: Number(position.x),
            y: Number(position.y),
            monitor: Number(position.monitor ?? this.position.monitor),
        };
        this.touch();
    }

    addApp(appId) {
        if (!this.apps.includes(appId)) {
            this.apps.push(appId);
            this.touch();
        }
    }

    removeApp(appId) {
        const next = this.apps.filter(id => id !== appId);
        if (next.length !== this.apps.length) {
            this.apps = next;
            this.touch();
        }
    }

    duplicate() {
        const copy = new FolderModel(this.toJSON());
        copy.id = `${this.id}-${GLib.uuid_string_random().slice(0, 8)}`;
        copy.title = `${this.title} Copy`;
        copy.position = {x: this.position.x + 28, y: this.position.y + 28, monitor: this.position.monitor};
        copy.createdAt = new Date().toISOString();
        copy.touch();
        return copy;
    }

    touch() {
        this.updatedAt = new Date().toISOString();
    }

    toJSON() {
        return clone({
            id: this.id,
            title: this.title,
            subtitle: this.subtitle,
            icon: this.icon,
            iconType: this.iconType,
            theme: this.theme,
            color: this.color,
            position: this.position,
            apps: this.apps,
            sortMode: this.sortMode,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
        });
    }
}

/**
 * Collection model for folder operations.
 */
export class FolderCollection {
    constructor(folders = []) {
        this._folders = folders.map(folder => folder instanceof FolderModel ? folder : new FolderModel(folder));
    }

    all() {
        return [...this._folders];
    }

    get(id) {
        return this._folders.find(folder => folder.id === id) ?? null;
    }

    create(title = 'New Folder') {
        const base = slugify(title);
        let id = base;
        let index = 2;
        while (this.get(id))
            id = `${base}-${index++}`;
        const folder = new FolderModel({id, title, apps: []});
        this._folders.push(folder);
        return folder;
    }

    delete(id) {
        const before = this._folders.length;
        this._folders = this._folders.filter(folder => folder.id !== id);
        return this._folders.length !== before;
    }

    duplicate(id) {
        const source = this.get(id);
        if (!source)
            return null;
        const copy = source.duplicate();
        this._folders.push(copy);
        return copy;
    }

    toJSON() {
        return this._folders.map(folder => folder.toJSON());
    }
}
