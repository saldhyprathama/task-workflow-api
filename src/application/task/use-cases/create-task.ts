import {
  TaskEvent,
  TaskEventType,
} from "../../../domain/event/entities/task-event";
import { Task } from "../../../domain/task/entities";
import { TaskPriority } from "../../../domain/task/value-objects";
import { ConflictError } from "../../../shared/app-error";
import { Clock } from "../../../shared/clock";
import { IdGenerator } from "../../../shared/id-generator";
import { TransactionManagerPort } from "../../../shared/transaction-manager.port";
import { TaskEventRepositoryPort } from "../../event/ports/task-event-repository.port";
import {
  IdempotencyRecord,
  IdempotencyRepositoryPort,
} from "../../idempotency/ports/idempotency-repository.port";
import { RequestHasher } from "../../idempotency/servides/request-hasher";
import {
  CreateTaskRequest,
  CreateTaskResponse,
  CreateTaskResult,
} from "../dto/create-task.dto";
import { TaskRepositoryPort } from "../ports/task-repository.port";

interface CreateTaskUseCaseDependencies {
  taskRepository: TaskRepositoryPort;
  idempotencyRepository: IdempotencyRepositoryPort;
  taskEventRepository: TaskEventRepositoryPort;
  transactionManager: TransactionManagerPort;
  requestHasher: RequestHasher;
  idGenerator: IdGenerator;
  clock: Clock;
}
export class CreateTaskUseCase {
  private readonly taskRepository: TaskRepositoryPort;
  private readonly idGenerator: IdGenerator;
  private readonly clock: Clock;
  private readonly transactionManager: TransactionManagerPort;
  private readonly requestHasher: RequestHasher;
  private readonly idempotencyRepository: IdempotencyRepositoryPort;
  private readonly taskEventRepository: TaskEventRepositoryPort;

  constructor(dependencies: CreateTaskUseCaseDependencies) {
    this.taskRepository = dependencies.taskRepository;
    this.idGenerator = dependencies.idGenerator;
    this.clock = dependencies.clock;
    this.transactionManager = dependencies.transactionManager;
    this.requestHasher = dependencies.requestHasher;
    this.idempotencyRepository = dependencies.idempotencyRepository;
    this.taskEventRepository = dependencies.taskEventRepository;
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

  private parseExistingRecord(
    record: IdempotencyRecord,
    requestHash: string
  ): CreateTaskResult {
    if (record.requestHash !== requestHash) {
      throw new ConflictError(
        "Idempotency-Key already used with different request payload"
      );
    }

    return {
      statusCode: record.responseStatus,
      data: JSON.parse(record.responseBody) as CreateTaskResponse,
      idempotentReplay: true,
    };
  }

  execute(request: CreateTaskRequest): CreateTaskResult {
    const priority = request.priority ?? TaskPriority.MEDIUM;
    const normalizedReqPayload = {
      title: request.title.trim(),
      priority,
    };

    const requestHash = request.idempotencyKey
      ? this.requestHasher.hash(normalizedReqPayload)
      : null;

    if (request.idempotencyKey && requestHash) {
      const existing = this.idempotencyRepository.findByKey(
        request.tenantId,
        request.idempotencyKey
      );

      if (existing) {
        return this.parseExistingRecord(existing, requestHash);
      }
    }

    const now = this.clock.nowIsoString();
    const task = Task.create({
      taskId: this.idGenerator.generate(),
      tenantId: request.tenantId,
      workspaceId: request.workspaceId,
      title: normalizedReqPayload.title,
      priority,
      now,
    });

    const response = this.toCreateTaskResponse(task);

    const taskEvent = new TaskEvent({
      eventId: this.idGenerator.generate(),
      taskId: task.taskId,
      tenantId: task.tenantId,
      workspaceId: task.workspaceId,
      eventType: TaskEventType.TASK_CREATED,
      payload: JSON.stringify(response),
      createdAt: now,
    });

    try {
      this.transactionManager.runInTransaction(() => {
        this.taskRepository.create(task);
        this.taskEventRepository.create(taskEvent);

        if (request.idempotencyKey && requestHash) {
          this.idempotencyRepository.save({
            idempotencyKey: request.idempotencyKey,
            tenantId: request.tenantId,
            requestHash,
            responseStatus: 201,
            responseBody: JSON.stringify(response),
          });
        }
      });
    } catch (error) {
      if (request.idempotencyKey && requestHash) {
        const existing = this.idempotencyRepository.findByKey(
          request.tenantId,
          request.idempotencyKey
        );

        if (existing) {
          return this.parseExistingRecord(existing, requestHash);
        }
      }

      throw error;
    }

    return {
      statusCode: 201,
      data: response,
      idempotentReplay: false,
    };
  }
}
