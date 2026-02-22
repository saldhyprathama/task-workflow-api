"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskDomainError = void 0;
class TaskDomainError extends Error {
    constructor(message) {
        super(message);
        this.name = "TaskDomainError";
    }
}
exports.TaskDomainError = TaskDomainError;
