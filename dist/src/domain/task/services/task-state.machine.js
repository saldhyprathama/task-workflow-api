"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskStateMachine = void 0;
const task_domain_error_1 = require("../errors/task-domain-error");
const value_objects_1 = require("../value-objects");
const allowedTransitions = {
    [value_objects_1.TaskState.NEW]: [value_objects_1.TaskState.IN_PROGRESS, value_objects_1.TaskState.CANCELLED],
    [value_objects_1.TaskState.IN_PROGRESS]: [value_objects_1.TaskState.DONE, value_objects_1.TaskState.CANCELLED],
    [value_objects_1.TaskState.DONE]: [],
    [value_objects_1.TaskState.CANCELLED]: [],
};
class TaskStateMachine {
    canTransition(from, to) {
        return allowedTransitions[from].includes(to);
    }
    assertTransition(from, to) {
        if (!this.canTransition(from, to)) {
            throw new task_domain_error_1.TaskDomainError(`Invalid transition: ${from} -> ${to}`);
        }
    }
}
exports.TaskStateMachine = TaskStateMachine;
