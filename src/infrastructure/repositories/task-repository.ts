import Database from "better-sqlite3";
import { TaskRepositoryPort } from "../../application/task/ports/task-repository.port";
import { Task } from "../../domain/task/entities";

export class TaskRepository implements TaskRepositoryPort {
  private readonly db: Database.Database;

  constructor(db: Database.Database) {
    this.db = db;
  }

  create(task: Task): void {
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

    statement.run(
      task.taskId,
      task.tenantId,
      task.workspaceId,
      task.title,
      task.priority,
      task.state,
      task.assigneeId,
      task.version,
      task.createdAt,
      task.updatedAt
    );
  }
}
