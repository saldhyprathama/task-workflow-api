import { Task } from "../../../domain/task/entities";

export interface TaskRepositoryPort {
  create(task: Task): void;
}
