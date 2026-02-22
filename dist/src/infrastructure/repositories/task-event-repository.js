"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskEventRepository = void 0;
class TaskEventRepository {
    constructor(db) {
        this.db = db;
    }
    create(event) {
        const statement = this.db.prepare(`
            INSERT INTO task_events(
                event_id,
                task_id,
                tenant_id,
                workspace_id,
                event_type,
                payload,
                created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?)`);
        statement.run(event.eventId, event.taskId, event.tenantId, event.workspaceId, event.eventType, event.payload, event.createdAt);
    }
}
exports.TaskEventRepository = TaskEventRepository;
