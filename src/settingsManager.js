/**
 * Owns the current runtime settings snapshot and change subscriptions.
 */
export class SettingsManager {
    constructor(config, eventBus) {
        this._config = config;
        this._eventBus = eventBus;
        this._snapshot = config.snapshot();
        this._disconnect = null;
    }

    enable() {
        this._disconnect = this._config.connectChanged(() => {
            this._snapshot = this._config.snapshot();
            this._eventBus.emit('settings-changed', this._snapshot);
        });
    }

    disable() {
        this._disconnect?.();
        this._disconnect = null;
    }

    get() {
        return this._snapshot;
    }
}
