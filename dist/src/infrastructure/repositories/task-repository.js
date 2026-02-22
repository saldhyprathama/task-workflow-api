"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskRepository = void 0;
class TaskRepository {
    constructor(db) {
        this.db = db;
    }
    create(task) {
        const statement = this.db.prepare(`
            INSERT INTO tasks (
            task_id,
            tenant_id,
            workspace_id,
            title,
            priority,
            state,
            assignee_id,
            version,
            created_at,
            updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        statement.run(task.taskId, task.tenantId, task.workspaceId, task.title, task.priority, task.state, task.assigneeId, task.version, task.createdAt, task.updatedAt);
    }
}
exports.TaskRepository = TaskRepository;
