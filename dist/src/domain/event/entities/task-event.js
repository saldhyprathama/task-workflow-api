"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskEvent = exports.TaskEventType = void 0;
exports.TaskEventType = {
    TASK_CREATED: "TaskCreated",
    TASK_ASSIGNED: "TaskAssigned",
    TASK_STATE_CHANGED: "TaskStateChanged",
};
class TaskEvent {
    constructor(props) {
        this.eventId = props.eventId;
        this.taskId = props.taskId;
        this.tenantId = props.tenantId;
        this.workspaceId = props.workspaceId;
        this.eventType = props.eventType;
        this.payload = props.payload;
        this.createdAt = props.createdAt;
    }
}
exports.TaskEvent = TaskEvent;
