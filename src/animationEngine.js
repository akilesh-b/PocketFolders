import Clutter from 'gi://Clutter';

/**
 * Centralizes animation timings so the UI can honor user speed preferences.
 */
export class AnimationEngine {
    constructor(configProvider) {
        this._configProvider = configProvider;
    }

    popupIn(actor) {
        actor.opacity = 0;
        actor.scale_x = 0.92;
        actor.scale_y = 0.92;
        actor.ease({
            opacity: 255,
            scale_x: 1,
            scale_y: 1,
            duration: this._duration(190),
            mode: Clutter.AnimationMode.EASE_OUT_BACK,
        });
    }

    popupOut(actor, onComplete) {
        actor.ease({
            opacity: 0,
            scale_x: 0.96,
            scale_y: 0.96,
            duration: this._duration(130),
            mode: Clutter.AnimationMode.EASE_IN_QUAD,
            onComplete,
        });
    }

    hover(actor, active) {
        actor.ease({
            translation_y: active ? -3 : 0,
            duration: this._duration(90),
            mode: Clutter.AnimationMode.EASE_OUT_QUAD,
        });
    }

    _duration(base) {
        const speed = this._configProvider().animationSpeed;
        if (speed <= 0)
            return 1;
        return Math.max(1, Math.round(base * (100 / speed)));
    }
}
