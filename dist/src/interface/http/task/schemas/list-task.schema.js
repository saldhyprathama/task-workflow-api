"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listTaskSchema = void 0;
const zod_1 = require("zod");
const value_objects_1 = require("../../../../domain/task/value-objects");
exports.listTaskSchema = zod_1.z.object({
    params: zod_1.z.object({
        workspaceId: zod_1.z.string().trim().min(1),
    }),
    headers: zod_1.z.object({
        tenantId: zod_1.z.string().trim().min(1).optional(),
    }),
    query: zod_1.z.object({
        state: zod_1.z
            .enum([
            value_objects_1.TaskState.NEW,
            value_objects_1.TaskState.IN_PROGRESS,
            value_objects_1.TaskState.DONE,
            value_objects_1.TaskState.CANCELLED,
        ])
            .optional(),
        priority: zod_1.z
            .enum([value_objects_1.TaskPriority.LOW, value_objects_1.TaskPriority.MEDIUM, value_objects_1.TaskPriority.HIGH])
            .optional(),
        assigneeId: zod_1.z.string().trim().min(1).optional(),
        cursor: zod_1.z.string().trim().min(1).optional(),
        limit: zod_1.z.coerce.number().int().positive().max(100).default(20),
    }),
});
