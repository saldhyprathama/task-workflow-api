import Database from "better-sqlite3";
import { TaskEvent } from "../../domain/event/entities/task-event";
import { TaskEventRepositoryPort } from "../../application/event/ports/task-event-repository.port";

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
}
