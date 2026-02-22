import Database from "better-sqlite3";
import { TaskEvent } from "../../domain/event/entities/task-event";
import { TaskEventRepositoryPort } from "../../application/event/ports/task-event-repository.port";
import { TaskEventDto } from "../../application/event/dto/task-event.dto";

interface TaskEventRow {
  event_id: string;
  task_id: string;
  tenant_id: string;
  workspace_id: string;
  event_type: string;
  payload: string;
  created_at: string;
}

export class TaskEventRepository implements TaskEventRepositoryPort {
  private readonly db: Database.Database;

  constructor(db: Database.Database) {
    this.db = db;
  }

  create(event: TaskEvent): void {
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

    statement.run(
      event.eventId,
      event.taskId,
      event.tenantId,
      event.workspaceId,
      event.eventType,
      event.payload,
      event.createdAt
    );
  }

  private parsePayloadToRecord(payload: string): Record<string, unknown> {
    try {
      const parsed = JSON.parse(payload) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }

      return { value: parsed };
    } catch {
      return { raw: payload };
    }
  }

  list(limit: number): TaskEventDto[] {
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

    const rows = statement.all(limit) as TaskEventRow[];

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
        version:
          typeof payloadVersion === "number" && Number.isFinite(payloadVersion)
            ? payloadVersion
            : 0,
        createdAt: item.created_at,
      };
    });
  }
}
