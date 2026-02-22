"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateTaskUseCase = void 0;
const task_event_1 = require("../../../domain/event/entities/task-event");
const entities_1 = require("../../../domain/task/entities");
const value_objects_1 = require("../../../domain/task/value-objects");
const app_error_1 = require("../../../shared/app-error");
class CreateTaskUseCase {
    constructor(dependencies) {
        this.taskRepository = dependencies.taskRepository;
        this.idGenerator = dependencies.idGenerator;
        this.clock = dependencies.clock;
        this.transactionManager = dependencies.transactionManager;
        this.requestHasher = dependencies.requestHasher;
        this.idempotencyRepository = dependencies.idempotencyRepository;
        this.taskEventRepository = dependencies.taskEventRepository;
    }
    toCreateTaskResponse(task) {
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
    parseExistingRecord(record, requestHash) {
        if (record.requestHash !== requestHash) {
            throw new app_error_1.ConflictError("Idempotency-Key already used with different request payload");
        }
        return {
            statusCode: record.responseStatus,
            data: JSON.parse(record.responseBody),
            idempotentReplay: true,
        };
    }
    execute(request) {
        const priority = request.priority ?? value_objects_1.TaskPriority.MEDIUM;
        const normalizedReqPayload = {
            title: request.title.trim(),
            priority,
        };
        const requestHash = request.idempotencyKey
            ? this.requestHasher.hash(normalizedReqPayload)
            : null;
        if (request.idempotencyKey && requestHash) {
            const existing = this.idempotencyRepository.findByKey(request.tenantId, request.idempotencyKey);
            if (existing) {
                return this.parseExistingRecord(existing, requestHash);
            }
        }
        const now = this.clock.nowIsoString();
        const task = entities_1.Task.create({
            taskId: this.idGenerator.generate(),
            tenantId: request.tenantId,
            workspaceId: request.workspaceId,
            title: normalizedReqPayload.title,
            priority,
            now,
        });
        const response = this.toCreateTaskResponse(task);
        const taskEvent = new task_event_1.TaskEvent({
            eventId: this.idGenerator.generate(),
            taskId: task.taskId,
            tenantId: task.tenantId,
            workspaceId: task.workspaceId,
            eventType: task_event_1.TaskEventType.TASK_CREATED,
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
        }
        catch (error) {
            if (request.idempotencyKey && requestHash) {
                const existing = this.idempotencyRepository.findByKey(request.tenantId, request.idempotencyKey);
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
exports.CreateTaskUseCase = CreateTaskUseCase;
