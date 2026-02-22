"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Task = void 0;
const value_objects_1 = require("../value-objects");
class Task {
    constructor(props) {
        this.taskId = props.taskId;
        this.tenantId = props.tenantId;
        this.workspaceId = props.workspaceId;
        this.title = props.title;
        this.priority = props.priority;
        this.state = props.state;
        this.assigneeId = props.assigneeId;
        this.version = props.version;
        this.createdAt = props.createdAt;
        this.updatedAt = props.updatedAt;
    }
    static create(props) {
        const normalizedTitle = props.title.trim();
        return new Task({
            taskId: props.taskId,
            tenantId: props.tenantId,
            workspaceId: props.workspaceId,
            title: normalizedTitle,
            priority: props.priority,
            state: value_objects_1.TaskState.NEW,
            assigneeId: null,
            version: 1,
            createdAt: props.now,
            updatedAt: props.now,
        });
    }
}
exports.Task = Task;
