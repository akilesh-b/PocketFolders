/**
 * Tracks transient UI owned by the extension.
 */
export class WindowManager {
    constructor() {
        this._popup = null;
    }

    setPopup(popup) {
        this.closePopup();
        this._popup = popup;
        popup.open();
    }

    closePopup() {
        this._popup?.close();
        this._popup = null;
    }

    destroy() {
        this.closePopup();
    }
}
