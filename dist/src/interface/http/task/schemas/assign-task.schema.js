"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assignTaskSchema = void 0;
const zod_1 = require("zod");
const value_objects_1 = require("../../../../domain/task/value-objects");
exports.assignTaskSchema = zod_1.z.object({
    params: zod_1.z.object({
        workspaceId: zod_1.z.string().trim().min(1),
        taskId: zod_1.z.string().trim().min(1),
    }),
    headers: zod_1.z.object({
        tenantId: zod_1.z.string().trim().min(1),
        role: zod_1.z.enum([value_objects_1.UserRole.AGENT, value_objects_1.UserRole.MANAGER]),
        ifMatchVersion: zod_1.z.coerce.number().int().positive(),
    }),
    body: zod_1.z.object({
        assignee_id: zod_1.z.string().trim().min(1),
    }),
});
