import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

/**
 * Launches applications and tracks usage counters for ranking.
 */
export class Launcher {
    constructor(logger, eventBus) {
        this._logger = logger;
        this._eventBus = eventBus;
        this._usage = new Map();
    }

    launch(app, options = {}) {
        if (!app?.appInfo)
            throw new Error('Cannot launch an unknown application');

        try {
            const context = global.create_app_launch_context(0, -1);
            if (options.terminal && app.executable)
                this._launchTerminal(app.executable);
            else
                app.appInfo.launch([], context);
            this._usage.set(app.id, (this._usage.get(app.id) ?? 0) + 1);
            this._eventBus.emit('app-launched', {appId: app.id});
        } catch (error) {
            this._logger.error(`Failed to launch ${app.name}`, error);
        }
    }

    usage(appId) {
        return this._usage.get(appId) ?? 0;
    }

    _launchTerminal(command) {
        const terminal = Gio.AppInfo.create_from_commandline(
            `gnome-terminal -- ${GLib.shell_quote(command)}`,
            'Terminal',
            Gio.AppInfoCreateFlags.SUPPORTS_STARTUP_NOTIFICATION
        );
        terminal.launch([], global.create_app_launch_context(0, -1));
    }
}
