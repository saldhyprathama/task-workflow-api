import Database from "better-sqlite3";
import {
  AssignTaskWithVersionInput,
  FindTaskByIdInput,
  FindTaskByIdWithTimelineInput,
  ListTasksInput,
  ListTasksResult,
  TaskRepositoryPort,
  TransitionTaskWithVersionInput,
} from "../../application/task/ports/task-repository.port";
import { Task } from "../../domain/task/entities";
import { TaskState } from "../../domain/task/value-objects";
import { TaskEvent } from "../../domain/event/entities/task-event";
import { TaskWithTimeline } from "../../application/task/dto/get-task.dto";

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

interface TaskWithTimelineRow extends TaskRow {
  timeline: string; // JSON string from SQL
}

interface TimelineItemRow {
  event_id: string;
  event_type: "TaskCreated" | "TaskAssigned" | "TaskStateChanged";
  payload: string;
  created_at: string;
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

  private parsePayloadToRecord(payload: string): Record<string, unknown> {
    const parsed = JSON.parse(payload) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }

    return { value: parsed };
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

  list(input: ListTasksInput): ListTasksResult {
    const whereClauses: string[] = ["workspace_id = ?"];
    const params: Array<string | number> = [input.workspaceId];

    if (input.tenantId) {
      whereClauses.push("tenant_id = ?");
      params.push(input.tenantId);
    }

    if (input.state) {
      whereClauses.push("state = ?");
      params.push(input.state);
    }

    if (input.priority) {
      whereClauses.push("priority = ?");
      params.push(input.priority);
    }

    if (input.assigneeId) {
      whereClauses.push("assignee_id = ?");
      params.push(input.assigneeId);
    }

    if (input.cursor) {
      whereClauses.push("(created_at < ? OR (created_at = ? AND task_id < ?))");
      params.push(input.cursor.createdAt, input.cursor.createdAt, input.cursor.taskId);
    }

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
      WHERE ${whereClauses.join(" AND ")}
      ORDER BY created_at DESC, task_id DESC
      LIMIT ?
    `);

    const rows = statement.all(...params, input.limit + 1) as TaskRow[];

    const hasMore = rows.length > input.limit;
    const pagedRows = hasMore ? rows.slice(0, input.limit) : rows;
    const tasks = pagedRows.map((row) => this.mapRowToTask(row));

    const lastRow = pagedRows[pagedRows.length - 1];
    const nextCursor =
      hasMore && lastRow
        ? {
            createdAt: lastRow.created_at,
            taskId: lastRow.task_id,
          }
        : null;

    return {
      tasks,
      nextCursor,
    };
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

  findByIdWithTimeline(
    input: FindTaskByIdWithTimelineInput
  ): TaskWithTimeline | null {
    const statement = this.db.prepare(`
        WITH target_task AS (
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
        WHERE task_id = ?
        LIMIT 1
      ),
      timeline AS (
        SELECT
          te.event_id,
          te.event_type,
          te.payload,
          te.created_at
        FROM task_events te
        JOIN target_task tt
          ON tt.task_id = te.task_id
        ORDER BY te.created_at DESC, te.event_id DESC
        LIMIT 20
      )
      SELECT
        tt.task_id,
        tt.tenant_id,
        tt.workspace_id,
        tt.title,
        tt.priority,
        tt.state,
        tt.assignee_id,
        tt.version,
        tt.created_at,
        tt.updated_at,
        COALESCE(
          (
            SELECT json_group_array(
              json_object(
                'event_id', tl.event_id,
                'event_type', tl.event_type,
                'payload', tl.payload,
                'created_at', tl.created_at
              )
            )
            FROM (
              SELECT
                event_id,
                event_type,
                payload,
                created_at
              FROM timeline
              ORDER BY created_at DESC, event_id DESC
            ) tl
          ),
          '[]'
        ) AS timeline
      FROM target_task tt
      LIMIT 1
        `);

    const row = statement.get(input.taskId) as TaskWithTimelineRow | undefined;

    if (!row) return null;

    const task = this.mapRowToTask(row);
    const parsedTimeline = JSON.parse(row.timeline) as TimelineItemRow[];

    const timeline = parsedTimeline.map((item) => {
      const taskEvent = new TaskEvent({
        eventId: item.event_id,
        taskId: task.taskId,
        tenantId: task.tenantId,
        workspaceId: task.workspaceId,
        eventType: item.event_type,
        payload: item.payload,
        createdAt: item.created_at,
      });

      return {
        ...taskEvent,
        payload: this.parsePayloadToRecord(taskEvent.payload),
      };
    });

    return Object.assign(task, { timeline });
  }
}
