"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemClock = void 0;
class SystemClock {
    nowIsoString() {
        return new Date().toISOString();
    }
}
exports.SystemClock = SystemClock;
