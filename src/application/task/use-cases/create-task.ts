import { Task } from "../../../domain/task/entities";
import { TaskPriority } from "../../../domain/task/value-objects";
import { Clock } from "../../../shared/clock";
import { IdGenerator } from "../../../shared/id-generator";
import {
  CreateTaskRequest,
  CreateTaskResponse,
  CreateTaskResult,
} from "../dto/create-task.dto";
import { TaskRepositoryPort } from "../ports/task-repository.port";

interface CreateTaskUseCaseDependencies {
  taskRepository: TaskRepositoryPort;
  idGenerator: IdGenerator;
  clock: Clock;
}
export class CreateTaskUseCase {
  private readonly taskRepository: TaskRepositoryPort;
  private readonly idGenerator: IdGenerator;
  private readonly clock: Clock;

  constructor(dependencies: CreateTaskUseCaseDependencies) {
    this.taskRepository = dependencies.taskRepository;
    this.idGenerator = dependencies.idGenerator;
    this.clock = dependencies.clock;
  }

  private toCreateTaskResponse(task: Task): CreateTaskResponse {
    return {
      task_id: task.taskId,
      tenant_id: task.tenantId,
      workspace_id: task.workspaceId,
      title: task.title,
      priority: task.priority,
      state: "NEW",
      assignee_id: null,
      version: task.version,
      created_at: task.createdAt,
      updated_at: task.updatedAt,
    };
  }

  execute(request: CreateTaskRequest): CreateTaskResult {
    const priority = request.priority ?? TaskPriority.MEDIUM;
    const normalizedReqPayload = {
      title: request.title.trim(),
      priority,
    };

    const task = Task.create({
      taskId: this.idGenerator.generate(),
      tenantId: request.tenantId,
      workspaceId: request.workspaceId,
      title: normalizedReqPayload.title,
      priority,
      now: this.clock.nowIsoString(),
    });

    const response = this.toCreateTaskResponse(task);

    try {
      this.taskRepository.create(task);
    } catch (error) {
      throw error;
    }

    return {
      statusCode: 201,
      data: response,
      idempotentReplay: false,
    };
  }
}
