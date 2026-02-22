import { z } from "zod";

export const getEventSchema = z.object({
  query: z.object({
    limit: z.coerce.number().int().positive().optional(),
  }),
});

export type GetEventSchema = z.infer<typeof getEventSchema>;
