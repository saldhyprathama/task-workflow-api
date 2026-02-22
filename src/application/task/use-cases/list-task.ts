import { ValidationError } from "../../../shared/app-error";
import {
  ListTaskItem,
  ListTasksCursor,
  ListTasksRequest,
  ListTasksResponse,
} from "../dto/list-task.dto";
import { TaskRepositoryPort } from "../ports/task-repository.port";
import { Task } from "../../../domain/task/entities";

interface ListTasksUseCaseDependencies {
  taskRepository: TaskRepositoryPort;
}

export class ListTasksUseCase {
  private readonly taskRepository: TaskRepositoryPort;

  constructor(dependencies: ListTasksUseCaseDependencies) {
    this.taskRepository = dependencies.taskRepository;
  }

  private toItem(task: Task): ListTaskItem {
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

  private decodeCursor(cursor: string): ListTasksCursor {
    const [createdAt, taskId, ...rest] = cursor.split("|");
    if (!createdAt || !taskId || rest.length > 0) {
      throw new ValidationError(
        "Invalid cursor. Use format: <created_at>|<task_id>"
      );
    }

    return { createdAt, taskId };
  }

  private encodeCursor(cursor: ListTasksCursor): string {
    return `${cursor.createdAt}|${cursor.taskId}`;
  }

  execute(request: ListTasksRequest): ListTasksResponse {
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
