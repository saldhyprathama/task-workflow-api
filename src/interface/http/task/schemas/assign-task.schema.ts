import { z } from "zod";
import { UserRole } from "../../../../domain/task/value-objects";

export const assignTaskSchema = z.object({
  params: z.object({
    workspaceId: z.string().trim().min(1),
    taskId: z.string().trim().min(1),
  }),
  headers: z.object({
    tenantId: z.string().trim().min(1),
    role: z.enum([UserRole.AGENT, UserRole.MANAGER]),
    ifMatchVersion: z.coerce.number().int().positive(),
  }),
  body: z.object({
    assignee_id: z.string().trim().min(1),
  }),
});

export type AssignTaskSchema = z.infer<typeof assignTaskSchema>;
