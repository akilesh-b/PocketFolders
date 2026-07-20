import {clamp} from './utils.js';

/**
 * Keeps folder and popup geometry inside the active monitor work area.
 */
export class MultiMonitor {
    monitorForPoint(x, y) {
        return global.display.get_monitor_index_for_rect({x, y, width: 1, height: 1});
    }

    workArea(index) {
        const monitor = index >= 0 ? index : global.display.get_primary_monitor();
        return global.display.get_monitor_work_area(monitor);
    }

    clampPoint(point, width, height) {
        const monitor = this.workArea(point.monitor);
        return {
            x: clamp(point.x, monitor.x, monitor.x + monitor.width - width),
            y: clamp(point.y, monitor.y, monitor.y + monitor.height - height),
            monitor: point.monitor,
        };
    }
}
