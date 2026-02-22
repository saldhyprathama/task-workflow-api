"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListTasksUseCase = void 0;
const app_error_1 = require("../../../shared/app-error");
class ListTasksUseCase {
    constructor(dependencies) {
        this.taskRepository = dependencies.taskRepository;
    }
    toItem(task) {
        return {
            task_id: task.taskId,
            tenant_id: task.tenantId,
            workspace_id: task.workspaceId,
            title: task.title,
            priority: task.priority,
            state: task.state,
            assignee_id: task.assigneeId,
            version: task.version,
            created_at: task.createdAt,
            updated_at: task.updatedAt,
        };
    }
    decodeCursor(cursor) {
        const [createdAt, taskId, ...rest] = cursor.split("|");
        if (!createdAt || !taskId || rest.length > 0) {
            throw new app_error_1.ValidationError("Invalid cursor. Use format: <created_at>|<task_id>");
        }
        return { createdAt, taskId };
    }
    encodeCursor(cursor) {
        return `${cursor.createdAt}|${cursor.taskId}`;
    }
    execute(request) {
        const decodedCursor = request.cursor
            ? this.decodeCursor(request.cursor)
            : undefined;
        const result = this.taskRepository.list({
            tenantId: request.tenantId,
            workspaceId: request.workspaceId,
            state: request.state,
            priority: request.priority,
            assigneeId: request.assigneeId,
            limit: request.limit,
            cursor: decodedCursor,
        });
        return {
            items: result.tasks.map((task) => this.toItem(task)),
            next_cursor: result.nextCursor
                ? this.encodeCursor(result.nextCursor)
                : null,
        };
    }
}
exports.ListTasksUseCase = ListTasksUseCase;
