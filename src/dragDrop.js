import Clutter from 'gi://Clutter';

import {snapPoint} from './utils.js';

/**
 * Pointer drag controller for movable desktop folder actors.
 */
export class DragController {
    constructor(actor, folder, configProvider, multiMonitor, onMoved) {
        this._actor = actor;
        this._folder = folder;
        this._configProvider = configProvider;
        this._multiMonitor = multiMonitor;
        this._onMoved = onMoved;
        this._signals = [];
        this._drag = null;
        actor.reactive = true;
        this._connect(actor, 'button-press-event', this._onPress.bind(this));
        this._connect(actor, 'button-release-event', this._onRelease.bind(this));
        this._connect(actor, 'motion-event', this._onMotion.bind(this));
    }

    destroy() {
        for (const [actor, id] of this._signals)
            actor.disconnect(id);
        this._signals = [];
    }

    _connect(actor, signal, callback) {
        this._signals.push([actor, actor.connect(signal, callback)]);
    }

    _onPress(actor, event) {
        if (event.get_button() !== Clutter.BUTTON_PRIMARY)
            return Clutter.EVENT_PROPAGATE;
        const [stageX, stageY] = event.get_coords();
        this._drag = {
            startX: stageX,
            startY: stageY,
            actorX: actor.x,
            actorY: actor.y,
            moved: false,
        };
        actor.grab_key_focus();
        return Clutter.EVENT_PROPAGATE;
    }

    _onMotion(actor, event) {
        if (!this._drag)
            return Clutter.EVENT_PROPAGATE;
        const [stageX, stageY] = event.get_coords();
        const dx = stageX - this._drag.startX;
        const dy = stageY - this._drag.startY;
        if (Math.abs(dx) + Math.abs(dy) > 4)
            this._drag.moved = true;
        actor.set_position(this._drag.actorX + dx, this._drag.actorY + dy);
        return Clutter.EVENT_STOP;
    }

    _onRelease(actor) {
        if (!this._drag)
            return Clutter.EVENT_PROPAGATE;
        const drag = this._drag;
        this._drag = null;
        if (!drag.moved)
            return Clutter.EVENT_PROPAGATE;

        const config = this._configProvider();
        const monitor = this._multiMonitor.monitorForPoint(actor.x, actor.y);
        let point = {x: actor.x, y: actor.y, monitor};
        if (config.snapToGrid)
            point = {...snapPoint(point, config.gridSize), monitor};
        point = this._multiMonitor.clampPoint(point, actor.width, actor.height);
        actor.set_position(point.x, point.y);
        this._onMoved(this._folder, point);
        return Clutter.EVENT_STOP;
    }
}
