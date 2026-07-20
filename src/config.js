import Gio from 'gi://Gio';

import {DEFAULT_SETTINGS} from './constants.js';

/**
 * Reads typed GSettings values and exposes a Shell-friendly config object.
 */
export class Config {
    constructor(extension) {
        this._settings = extension.getSettings();
    }

    snapshot() {
        return {
            folderSize: this._int('folder-size', DEFAULT_SETTINGS.folderSize),
            iconSize: this._int('icon-size', DEFAULT_SETTINGS.iconSize),
            gridColumns: this._int('grid-columns', DEFAULT_SETTINGS.gridColumns),
            popupWidth: this._int('popup-width', DEFAULT_SETTINGS.popupWidth),
            popupHeight: this._int('popup-height', DEFAULT_SETTINGS.popupHeight),
            cornerRadius: this._int('corner-radius', DEFAULT_SETTINGS.cornerRadius),
            transparency: this._int('transparency', DEFAULT_SETTINGS.transparency),
            shadowIntensity: this._int('shadow-intensity', DEFAULT_SETTINGS.shadowIntensity),
            animationSpeed: this._int('animation-speed', DEFAULT_SETTINGS.animationSpeed),
            snapToGrid: this._settings.get_boolean('snap-to-grid'),
            gridSize: this._int('grid-size', DEFAULT_SETTINGS.gridSize),
            theme: this._settings.get_string('theme') || DEFAULT_SETTINGS.theme,
        };
    }

    connectChanged(callback) {
        const id = this._settings.connect('changed', callback);
        return () => this._settings.disconnect(id);
    }

    bind(key, object, property) {
        this._settings.bind(key, object, property, Gio.SettingsBindFlags.DEFAULT);
    }

    _int(key, fallback) {
        const value = this._settings.get_int(key);
        return Number.isFinite(value) ? value : fallback;
    }
}
