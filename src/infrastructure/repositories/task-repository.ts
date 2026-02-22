import Database from "better-sqlite3";
import {
  AssignTaskWithVersionInput,
  FindTaskByIdInput,
  TaskRepositoryPort,
  TransitionTaskWithVersionInput,
} from "../../application/task/ports/task-repository.port";
import { Task } from "../../domain/task/entities";
import { TaskState } from "../../domain/task/value-objects";

interface TaskRow {
  task_id: string;
  tenant_id: string;
  workspace_id: string;
  title: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  state: "NEW" | "IN_PROGRESS" | "DONE" | "CANCELLED";
  assignee_id: string | null;
  version: number;
  created_at: string;
  updated_at: string;
}

export class TaskRepository implements TaskRepositoryPort {
  private readonly db: Database.Database;

  constructor(db: Database.Database) {
    this.db = db;
  }

  private mapRowToTask(row: TaskRow): Task {
    return new Task({
      taskId: row.task_id,
      tenantId: row.tenant_id,
      workspaceId: row.workspace_id,
      title: row.title,
      priority: row.priority,
      state: row.state,
      assigneeId: row.assignee_id,
      version: row.version,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });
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

  findById(input: FindTaskByIdInput): Task | null {
    const statement = this.db.prepare(`
        SELECT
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
      FROM tasks
      WHERE tenant_id = ? AND workspace_id = ? AND task_id = ?
      LIMIT 1 
    `);

    const row = statement.get(
      input.tenantId,
      input.workspaceId,
      input.taskId
    ) as TaskRow | undefined;

    if (!row) return null;

    return this.mapRowToTask(row);
  }

  assignWithVersion(input: AssignTaskWithVersionInput): boolean {
    const statement = this.db.prepare(`
      UPDATE tasks
      SET
        assignee_id = ?,
        version = ?,
        updated_at = ?
      WHERE tenant_id = ?
        AND workspace_id = ?
        AND task_id = ?
        AND version = ?
        AND state IN (?, ?)
    `);

    const result = statement.run(
      input.assigneeId,
      input.nextVersion,
      input.updatedAt,
      input.tenantId,
      input.workspaceId,
      input.taskId,
      input.expectedVersion,
      TaskState.NEW,
      TaskState.IN_PROGRESS
    );

    return result.changes === 1;
  }

  transitionWithVersion(input: TransitionTaskWithVersionInput): boolean {
    const statement = this.db.prepare(`
        UPDATE tasks
        SET
            state = ?,
            version = ?,
            updated_at = ?
        WHERE tenant_id = ?
            AND workspace_id = ?
            AND task_id = ?
            AND version = ?
    `);

    const result = statement.run(
      input.toState,
      input.nextVersion,
      input.updatedAt,
      input.tenantId,
      input.workspaceId,
      input.taskId,
      input.expectedVersion
    );

    return result.changes === 1;
  }
}
