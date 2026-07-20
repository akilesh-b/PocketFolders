export const EXTENSION_UUID = 'pocketfolders@akilesh.local';
export const CONFIG_VERSION = 1;
export const DATA_FILE = 'folders.json';
export const BACKUP_DIR = 'backups';

export const DEFAULT_SETTINGS = Object.freeze({
    folderSize: 82,
    iconSize: 54,
    gridColumns: 4,
    popupWidth: 460,
    popupHeight: 520,
    cornerRadius: 28,
    transparency: 6,
    shadowIntensity: 72,
    animationSpeed: 100,
    snapToGrid: true,
    gridSize: 24,
    theme: 'system',
});

export const SORT_MODES = Object.freeze({
    MANUAL: 'manual',
    ALPHA: 'alpha',
    CATEGORY: 'category',
    RECENT: 'recent',
});

export const EVENTS = Object.freeze({
    FOLDERS_CHANGED: 'folders-changed',
    FOLDER_SELECTED: 'folder-selected',
    FOLDER_MOVED: 'folder-moved',
    APP_LAUNCHED: 'app-launched',
    SETTINGS_CHANGED: 'settings-changed',
});
