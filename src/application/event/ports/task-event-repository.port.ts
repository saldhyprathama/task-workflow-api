import { TaskEvent } from "../../../domain/event/entities/task-event";

export interface TaskEventRepositoryPort {
  create(event: TaskEvent): void;
}
