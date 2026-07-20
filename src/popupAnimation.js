/**
 * Backwards-compatible wrapper kept separate for future motion profiles.
 */
export class PopupAnimation {
    constructor(animationEngine) {
        this._engine = animationEngine;
    }

    open(actor) {
        this._engine.popupIn(actor);
    }

    close(actor, onComplete) {
        this._engine.popupOut(actor, onComplete);
    }
}
