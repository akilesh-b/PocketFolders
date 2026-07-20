import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

import {PocketFoldersController} from './src/folderManager.js';
import {Logger} from './src/logger.js';

/**
 * GNOME Shell extension entry point.
 */
export default class PocketFoldersExtension extends Extension {
    enable() {
        this._logger = new Logger('PocketFolders');
        this._controller = new PocketFoldersController(this, this._logger);
        this._controller.enable();
    }

    disable() {
        this._controller?.disable();
        this._controller = null;
        this._logger = null;
    }
}
