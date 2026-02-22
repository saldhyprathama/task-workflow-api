import { TaskEvent } from "../../../domain/event/entities/task-event";
import { TaskEventDto } from "../dto/task-event.dto";

export interface TaskEventRepositoryPort {
  create(event: TaskEvent): void;
  list(limit: number): TaskEventDto[];
}
