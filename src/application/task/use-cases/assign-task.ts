import {
  TaskEvent,
  TaskEventType,
} from "../../../domain/event/entities/task-event";
import { TaskState, UserRole } from "../../../domain/task/value-objects";
import {
  AuthorizationError,
  ConflictError,
  NotFoundError,
} from "../../../shared/app-error";
import { Clock } from "../../../shared/clock";
import { IdGenerator } from "../../../shared/id-generator";
import { TransactionManagerPort } from "../../../shared/transaction-manager.port";
import { TaskEventRepositoryPort } from "../../event/ports/task-event-repository.port";
import { AssignTaskRequest, AssignTaskResponse } from "../dto/assign-task.dto";
import { TaskRepositoryPort } from "../ports/task-repository.port";

interface AssignTaskUseCaseDependencies {
  taskRepository: TaskRepositoryPort;
  transactionManager: TransactionManagerPort;
  taskEventRepository: TaskEventRepositoryPort;
  idGenerator: IdGenerator;
  clock: Clock;
}

export class AssignTaskUseCase {
  private readonly taskRepository: TaskRepositoryPort;
  private readonly transactionManager: TransactionManagerPort;
  private readonly taskEventRepository: TaskEventRepositoryPort;
  private readonly idGenerator: IdGenerator;
  private readonly clock: Clock;

  constructor(dependencies: AssignTaskUseCaseDependencies) {
    this.taskRepository = dependencies.taskRepository;
    this.transactionManager = dependencies.transactionManager;
    this.taskEventRepository = dependencies.taskEventRepository;
    this.idGenerator = dependencies.idGenerator;
    this.clock = dependencies.clock;
  }

  execute(request: AssignTaskRequest): AssignTaskResponse {
    if (request.role !== UserRole.MANAGER) {
      throw new AuthorizationError("Only MANAGER can assign task");
    }

    const existingTask = this.taskRepository.findById({
      tenantId: request.tenantId,
      workspaceId: request.workspaceId,
      taskId: request.taskId,
    });

    if (!existingTask) {
      throw new NotFoundError("Task not found");
    }

    if (
      existingTask.state !== TaskState.NEW &&
      existingTask.state !== TaskState.IN_PROGRESS
    ) {
      throw new ConflictError(
        "Task can only be assigned when state is NEW or IN_PROGRESS"
      );
    }

    if (existingTask.version !== request.ifMatchVersion) {
      throw new ConflictError("Version mismatch");
    }

    const now = this.clock.nowIsoString();
    const assignedTask = existingTask.assign(request.assigneeId, now);
    const response = {
      task_id: assignedTask.taskId,
      tenant_id: assignedTask.tenantId,
      workspace_id: assignedTask.workspaceId,
      title: assignedTask.title,
      priority: assignedTask.priority,
      state: assignedTask.state,
      assignee_id: assignedTask.assigneeId,
      version: assignedTask.version,
      created_at: assignedTask.createdAt,
      updated_at: assignedTask.updatedAt,
    };

    this.transactionManager.runInTransaction(() => {
      const isUpdated = this.taskRepository.assignWithVersion({
        tenantId: request.tenantId,
        workspaceId: request.workspaceId,
        taskId: request.taskId,
        assigneeId: assignedTask.assigneeId as string,
        expectedVersion: existingTask.version,
        nextVersion: assignedTask.version,
        updatedAt: assignedTask.updatedAt,
      });

      if (!isUpdated) {
        throw new ConflictError("Version mismatch");
      }

      const taskEvent = new TaskEvent({
        eventId: this.idGenerator.generate(),
        taskId: existingTask.taskId,
        tenantId: existingTask.tenantId,
        workspaceId: existingTask.workspaceId,
        eventType: TaskEventType.TASK_ASSIGNED,
        payload: JSON.stringify(response),
        createdAt: now,
      });

      this.taskEventRepository.create(taskEvent);
    });

    return response;
  }
}
