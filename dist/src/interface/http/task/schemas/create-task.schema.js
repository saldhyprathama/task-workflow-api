"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTaskSchema = void 0;
const zod_1 = require("zod");
const value_objects_1 = require("../../../../domain/task/value-objects");
exports.createTaskSchema = zod_1.z.object({
    params: zod_1.z.object({
        workspaceId: zod_1.z.string().trim().min(1),
    }),
    headers: zod_1.z.object({
        tenantId: zod_1.z.string().trim().min(1),
        role: zod_1.z.enum([value_objects_1.UserRole.AGENT, value_objects_1.UserRole.MANAGER]),
        idempotencyKey: zod_1.z.string().trim().min(1).optional(),
    }),
    body: zod_1.z.object({
        title: zod_1.z.string().trim().min(1).max(120),
        priority: zod_1.z
            .enum([value_objects_1.TaskPriority.LOW, value_objects_1.TaskPriority.MEDIUM, value_objects_1.TaskPriority.HIGH])
            .optional(),
    }),
});
