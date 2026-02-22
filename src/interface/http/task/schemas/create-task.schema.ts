import { z } from "zod";
import { TaskPriority, UserRole } from "../../../../domain/task/value-objects";

export const createTaskSchema = z.object({
  params: z.object({
    workspaceId: z.string().trim().min(1),
  }),
  headers: z.object({
    tenantId: z.string().trim().min(1),
    role: z.enum([UserRole.AGENT, UserRole.MANAGER]),
    idempotencyKey: z.string().trim().min(1).optional(),
  }),
  body: z.object({
    title: z.string().trim().min(1).max(120),
    priority: z
      .enum([TaskPriority.LOW, TaskPriority.MEDIUM, TaskPriority.HIGH])
      .optional(),
  }),
});

export type CreateTaskSchema = z.infer<typeof createTaskSchema>;
