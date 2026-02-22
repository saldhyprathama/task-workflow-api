import {
  GetTaskRequest,
  GetTaskResponse,
  TaskWithTimeline,
} from "../dto/get-task.dto";
import { TaskRepositoryPort } from "../ports/task-repository.port";

interface GetTaskUseCaseDependencies {
  taskRepository: TaskRepositoryPort;
}
export class GetTaskUseCase {
  private readonly taskRepository: TaskRepositoryPort;

  constructor(dependencies: GetTaskUseCaseDependencies) {
    this.taskRepository = dependencies.taskRepository;
  }

  execute(request: GetTaskRequest): TaskWithTimeline | null {
    const task = this.taskRepository.findByIdWithTimeline(request);

    return task;
  }
}
