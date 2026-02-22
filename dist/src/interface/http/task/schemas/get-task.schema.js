"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTaskSchema = void 0;
const zod_1 = require("zod");
exports.getTaskSchema = zod_1.z.object({
    params: zod_1.z.object({
        taskId: zod_1.z.string().trim().min(1),
    }),
});
