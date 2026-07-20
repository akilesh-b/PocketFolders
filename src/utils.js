import GLib from 'gi://GLib';

/**
 * Create a stable folder id from user-facing text.
 */
export function slugify(value) {
    const normalized = String(value).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return normalized.replace(/^-+|-+$/g, '') || `folder-${GLib.uuid_string_random().slice(0, 8)}`;
}

/**
 * Return a defensive deep copy for JSON-compatible values.
 */
export function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

/**
 * Clamp a number to a closed interval.
 */
export function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

/**
 * Debounce a callback using GLib main loop timers.
 */
export function debounce(callback, delayMs) {
    let id = 0;
    return (...args) => {
        if (id)
            GLib.source_remove(id);
        id = GLib.timeout_add(GLib.PRIORITY_DEFAULT, delayMs, () => {
            id = 0;
            callback(...args);
            return GLib.SOURCE_REMOVE;
        });
    };
}

/**
 * Format app counts without layout surprises.
 */
export function appCountLabel(count) {
    return count > 99 ? '99+' : String(count);
}

/**
 * Snap desktop coordinates to a grid.
 */
export function snapPoint(point, gridSize) {
    return {
        x: Math.round(point.x / gridSize) * gridSize,
        y: Math.round(point.y / gridSize) * gridSize,
    };
}
