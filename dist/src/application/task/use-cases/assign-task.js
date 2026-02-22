"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssignTaskUseCase = void 0;
const task_event_1 = require("../../../domain/event/entities/task-event");
const value_objects_1 = require("../../../domain/task/value-objects");
const app_error_1 = require("../../../shared/app-error");
class AssignTaskUseCase {
    constructor(dependencies) {
        this.taskRepository = dependencies.taskRepository;
        this.transactionManager = dependencies.transactionManager;
        this.taskEventRepository = dependencies.taskEventRepository;
        this.idGenerator = dependencies.idGenerator;
        this.clock = dependencies.clock;
    }
    execute(request) {
        if (request.role !== value_objects_1.UserRole.MANAGER) {
            throw new app_error_1.AuthorizationError("Only MANAGER can assign task");
        }
        const existingTask = this.taskRepository.findById({
            tenantId: request.tenantId,
            workspaceId: request.workspaceId,
            taskId: request.taskId,
        });
        if (!existingTask) {
            throw new app_error_1.NotFoundError("Task not found");
        }
        if (existingTask.state !== value_objects_1.TaskState.NEW &&
            existingTask.state !== value_objects_1.TaskState.IN_PROGRESS) {
            throw new app_error_1.ConflictError("Task can only be assigned when state is NEW or IN_PROGRESS");
        }
        if (existingTask.version !== request.ifMatchVersion) {
            throw new app_error_1.ConflictError("Version mismatch");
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
                assigneeId: assignedTask.assigneeId,
                expectedVersion: existingTask.version,
                nextVersion: assignedTask.version,
                updatedAt: assignedTask.updatedAt,
            });
            if (!isUpdated) {
                throw new app_error_1.ConflictError("Version mismatch");
            }
            const taskEvent = new task_event_1.TaskEvent({
                eventId: this.idGenerator.generate(),
                taskId: existingTask.taskId,
                tenantId: existingTask.tenantId,
                workspaceId: existingTask.workspaceId,
                eventType: task_event_1.TaskEventType.TASK_ASSIGNED,
                payload: JSON.stringify(response),
                createdAt: now,
            });
            this.taskEventRepository.create(taskEvent);
        });
        return response;
    }
}
exports.AssignTaskUseCase = AssignTaskUseCase;
