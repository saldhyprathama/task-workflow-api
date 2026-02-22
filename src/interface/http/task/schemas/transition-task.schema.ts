import { z } from "zod";
import { TaskState, UserRole } from "../../../../domain/task/value-objects";

export const transitionTaskSchema = z.object({
  params: z.object({
    workspaceId: z.string().trim().min(1),
    taskId: z.string().trim().min(1),
  }),
  headers: z.object({
    tenantId: z.string().trim().min(1),
    role: z.enum([UserRole.AGENT, UserRole.MANAGER]),
    ifMatchVersion: z.coerce.number().int().positive(),
    userId: z.string().trim().min(1).optional(),
  }),
  body: z.object({
    to_state: z.enum([
      TaskState.IN_PROGRESS,
      TaskState.DONE,
      TaskState.CANCELLED,
    ]),
  }),
});

export type TransitionTaskSchema = z.infer<typeof transitionTaskSchema>;
