export const TaskState = {
  NEW: "NEW",
  IN_PROGRESS: "IN_PROGRESS",
  DONE: "DONE",
  CANCELLED: "CANCELLED",
} as const;

export type TaskState = (typeof TaskState)[keyof typeof TaskState];
