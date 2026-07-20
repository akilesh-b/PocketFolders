/**
 * Small structured logger for Shell extension diagnostics.
 */
export class Logger {
    constructor(namespace) {
        this._namespace = namespace;
    }

    debug(message, context = null) {
        if (globalThis.pocketFoldersDebug)
            this._write('DEBUG', message, context);
    }

    info(message, context = null) {
        this._write('INFO', message, context);
    }

    warn(message, context = null) {
        this._write('WARN', message, context);
    }

    error(message, error = null) {
        const context = error?.stack ?? error?.message ?? error;
        this._write('ERROR', message, context);
    }

    _write(level, message, context) {
        const suffix = context ? ` ${JSON.stringify(context)}` : '';
        console.log(`[${this._namespace}] ${level}: ${message}${suffix}`);
    }
}
