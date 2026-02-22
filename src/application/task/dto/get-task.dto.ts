import { TaskEvent } from "../../../domain/event/entities/task-event";
import { Task } from "../../../domain/task/entities";

export interface GetTaskRequest {
  taskId: string;
}

export interface GetTaskResponse extends Task {
  timeline: TaskEvent[];
}

export interface TaskWithTimeline extends Task {
  timeline: (Omit<TaskEvent, "payload"> & {
    payload: Record<string, unknown>;
  })[];
}
