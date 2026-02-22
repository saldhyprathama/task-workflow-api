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
    parsePayloadToRecord(payload) {
        try {
            const parsed = JSON.parse(payload);
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
                return parsed;
            }
            return { value: parsed };
        }
        catch {
            return { raw: payload };
        }
    }
    list(limit) {
        const statement = this.db.prepare(`
          SELECT
            event_id,
            task_id,
            tenant_id,
            workspace_id,
            event_type,
            payload,
            created_at
          FROM task_events
          ORDER BY created_at DESC
          LIMIT ?
        `);
        const rows = statement.all(limit);
        return rows.map((item) => {
            const payload = this.parsePayloadToRecord(item.payload);
            const payloadVersion = payload.version;
            return {
                eventId: item.event_id,
                taskId: item.task_id,
                tenantId: item.tenant_id,
                workspaceId: item.workspace_id,
                eventType: item.event_type,
                payload,
                version: typeof payloadVersion === "number" && Number.isFinite(payloadVersion)
                    ? payloadVersion
                    : 0,
                createdAt: item.created_at,
            };
        });
    }
}
exports.TaskEventRepository = TaskEventRepository;
