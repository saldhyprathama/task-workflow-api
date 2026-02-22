import {
  TaskEvent,
  TaskEventType,
} from "../../../domain/event/entities/task-event";
import { TaskStateMachine } from "../../../domain/task/services/task-state.machine";
import { TaskState, UserRole } from "../../../domain/task/value-objects";
import {
  AuthorizationError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../../../shared/app-error";
import { Clock } from "../../../shared/clock";
import { IdGenerator } from "../../../shared/id-generator";
import { TransactionManagerPort } from "../../../shared/transaction-manager.port";
import { TaskEventRepositoryPort } from "../../event/ports/task-event-repository.port";
import {
  TransitionTaskRequest,
  TransitionTaskResponse,
} from "../dto/transition-task.dto";
import { TaskRepositoryPort } from "../ports/task-repository.port";

interface TransitionTaskUseCaseDependencies {
  taskRepository: TaskRepositoryPort;
  transactionManager: TransactionManagerPort;
  taskEventRepository: TaskEventRepositoryPort;
  stateMachine: TaskStateMachine;
  idGenerator: IdGenerator;
  clock: Clock;
}

export class TransitionTaskUseCase {
  private readonly taskRepository: TaskRepositoryPort;
  private readonly transactionManager: TransactionManagerPort;
  private readonly taskEventRepositry: TaskEventRepositoryPort;
  private readonly stateMachine: TaskStateMachine;
  private readonly idGenerator: IdGenerator;
  private readonly clock: Clock;

  constructor(dependencies: TransitionTaskUseCaseDependencies) {
    this.taskRepository = dependencies.taskRepository;
    this.transactionManager = dependencies.transactionManager;
    this.stateMachine = dependencies.stateMachine;
    this.idGenerator = dependencies.idGenerator;
    this.clock = dependencies.clock;
    this.taskEventRepositry = dependencies.taskEventRepository;
  }

  private authorizeTransition(
    role: UserRole,
    actorId: string | undefined,
    fromState: TaskState,
    toState: TaskState,
    assigneeId: string | null
  ): void {
    if (role === UserRole.MANAGER) {
      if (toState !== TaskState.CANCELLED) {
        throw new AuthorizationError(
          "Manager can only transition task to CANCELLED"
        );
      }
      return;
    }

    if (role === UserRole.AGENT) {
      if (!assigneeId || assigneeId !== actorId) {
        throw new AuthorizationError("Agent can only transition assigned task");
      }

      const canStart =
        fromState === TaskState.NEW && toState === TaskState.IN_PROGRESS;
      const canComplete =
        fromState === TaskState.IN_PROGRESS && toState === TaskState.DONE;

      if (!canStart && !canComplete) {
        throw new AuthorizationError(
          "Agent is not allowed for this transition"
        );
      }
    }
  }

  execute(request: TransitionTaskRequest): TransitionTaskResponse {
    if (request.role === UserRole.AGENT && !request.actorId) {
      throw new ValidationError("X-User-Id is required for agent");
    }

    const existingTask = this.taskRepository.findById({
      tenantId: request.tenantId,
      workspaceId: request.workspaceId,
      taskId: request.taskId,
    });

    if (!existingTask) {
      throw new NotFoundError("Task not found");
    }

    if (existingTask.version !== request.ifMatchVersion) {
      throw new ConflictError("Version mismatch");
    }

    this.stateMachine.assertTransition(existingTask.state, request.toState);

    this.authorizeTransition(
      request.role,
      request.actorId,
      existingTask.state,
      request.toState,
      existingTask.assigneeId
    );

    const now = this.clock.nowIsoString();
    const transitionedTask = existingTask.transitionTo(request.toState, now);

    this.transactionManager.runInTransaction(() => {
      const updated = this.taskRepository.transitionWithVersion({
        tenantId: transitionedTask.tenantId,
        workspaceId: transitionedTask.workspaceId,
        taskId: transitionedTask.taskId,
        toState: transitionedTask.state,
        expectedVersion: existingTask.version,
        nextVersion: transitionedTask.version,
        updatedAt: transitionedTask.updatedAt,
      });

      if (!updated) throw new ConflictError("Version Mismatch");

      const taskEvent = new TaskEvent({
        eventId: this.idGenerator.generate(),
        taskId: transitionedTask.taskId,
        tenantId: transitionedTask.tenantId,
        workspaceId: transitionedTask.workspaceId,
        eventType: TaskEventType.TASK_STATE_CHANGED,
        payload: JSON.stringify(transitionedTask),
        createdAt: now,
      });

      this.taskEventRepositry.create(taskEvent);
    });

    return {
      task_id: transitionedTask.taskId,
      tenant_id: transitionedTask.tenantId,
      workspace_id: transitionedTask.workspaceId,
      title: transitionedTask.title,
      priority: transitionedTask.priority,
      state: transitionedTask.state,
      assignee_id: transitionedTask.assigneeId,
      version: transitionedTask.version,
      created_at: transitionedTask.createdAt,
      updated_at: transitionedTask.updatedAt,
    };
  }
}
