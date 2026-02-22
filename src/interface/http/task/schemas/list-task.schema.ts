import { z } from "zod";
import {
  TaskPriority,
  TaskState,
} from "../../../../domain/task/value-objects";

export const listTaskSchema = z.object({
  params: z.object({
    workspaceId: z.string().trim().min(1),
  }),
  headers: z.object({
    tenantId: z.string().trim().min(1).optional(),
  }),
  query: z.object({
    state: z
      .enum([
        TaskState.NEW,
        TaskState.IN_PROGRESS,
        TaskState.DONE,
        TaskState.CANCELLED,
      ])
      .optional(),
    priority: z
      .enum([TaskPriority.LOW, TaskPriority.MEDIUM, TaskPriority.HIGH])
      .optional(),
    assigneeId: z.string().trim().min(1).optional(),
    cursor: z.string().trim().min(1).optional(),
    limit: z.coerce.number().int().positive().max(100).default(20),
  }),
});

export type ListTaskSchema = z.infer<typeof listTaskSchema>;
