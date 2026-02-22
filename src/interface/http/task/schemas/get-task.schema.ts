import { z } from "zod";

export const getTaskSchema = z.object({
  params: z.object({
    taskId: z.string().trim().min(1),
  }),
});

export type CreateTaskSchema = z.infer<typeof getTaskSchema>;
