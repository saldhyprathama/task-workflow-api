"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskPriority = void 0;
exports.isTaskPriority = isTaskPriority;
exports.TaskPriority = {
    LOW: "LOW",
    MEDIUM: "MEDIUM",
    HIGH: "HIGH",
};
function isTaskPriority(value) {
    return Object.values(exports.TaskPriority).includes(value);
}
