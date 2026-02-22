"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransitionTaskUseCase = void 0;
const task_event_1 = require("../../../domain/event/entities/task-event");
const value_objects_1 = require("../../../domain/task/value-objects");
const app_error_1 = require("../../../shared/app-error");
class TransitionTaskUseCase {
    constructor(dependencies) {
        this.taskRepository = dependencies.taskRepository;
        this.transactionManager = dependencies.transactionManager;
        this.stateMachine = dependencies.stateMachine;
        this.idGenerator = dependencies.idGenerator;
        this.clock = dependencies.clock;
        this.taskEventRepositry = dependencies.taskEventRepository;
    }
    authorizeTransition(role, actorId, fromState, toState, assigneeId) {
        if (role === value_objects_1.UserRole.MANAGER) {
            if (toState !== value_objects_1.TaskState.CANCELLED) {
                throw new app_error_1.AuthorizationError("Manager can only transition task to CANCELLED");
            }
            return;
        }
        if (role === value_objects_1.UserRole.AGENT) {
            if (!assigneeId || assigneeId !== actorId) {
                throw new app_error_1.AuthorizationError("Agent can only transition assigned task");
            }
            const canStart = fromState === value_objects_1.TaskState.NEW && toState === value_objects_1.TaskState.IN_PROGRESS;
            const canComplete = fromState === value_objects_1.TaskState.IN_PROGRESS && toState === value_objects_1.TaskState.DONE;
            if (!canStart && !canComplete) {
                throw new app_error_1.AuthorizationError("Agent is not allowed for this transition");
            }
        }
    }
    execute(request) {
        if (request.role === value_objects_1.UserRole.AGENT && !request.actorId) {
            throw new app_error_1.ValidationError("X-User-Id is required for agent");
        }
        const existingTask = this.taskRepository.findById({
            tenantId: request.tenantId,
            workspaceId: request.workspaceId,
            taskId: request.taskId,
        });
        if (!existingTask) {
            throw new app_error_1.NotFoundError("Task not found");
        }
        if (existingTask.version !== request.ifMatchVersion) {
            throw new app_error_1.ConflictError("Version mismatch");
        }
        this.stateMachine.assertTransition(existingTask.state, request.toState);
        this.authorizeTransition(request.role, request.actorId, existingTask.state, request.toState, existingTask.assigneeId);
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
            if (!updated)
                throw new app_error_1.ConflictError("Version Mismatch");
            const taskEvent = new task_event_1.TaskEvent({
                eventId: this.idGenerator.generate(),
                taskId: transitionedTask.taskId,
                tenantId: transitionedTask.tenantId,
                workspaceId: transitionedTask.workspaceId,
                eventType: task_event_1.TaskEventType.TASK_STATE_CHANGED,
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
exports.TransitionTaskUseCase = TransitionTaskUseCase;
