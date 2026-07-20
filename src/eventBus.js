/**
 * Minimal signal bus with deterministic cleanup.
 */
export class EventBus {
    constructor() {
        this._listeners = new Map();
    }

    on(eventName, callback) {
        const listeners = this._listeners.get(eventName) ?? new Set();
        listeners.add(callback);
        this._listeners.set(eventName, listeners);
        return () => listeners.delete(callback);
    }

    emit(eventName, payload = null) {
        for (const callback of this._listeners.get(eventName) ?? [])
            callback(payload);
    }

    clear() {
        this._listeners.clear();
    }
}
