import { TaskEventDto, TaskEventRequestDto } from "../dto/task-event.dto";
import { TaskEventRepositoryPort } from "../ports/task-event-repository.port";

interface GetEventUseCaseDependencies {
  taskEventRepository: TaskEventRepositoryPort;
}
export class GetEventUseCase {
  private readonly taskEventRepository: TaskEventRepositoryPort;

  constructor(dependencies: GetEventUseCaseDependencies) {
    this.taskEventRepository = dependencies.taskEventRepository;
  }

  execute(request: TaskEventRequestDto): TaskEventDto[] {
    const result = this.taskEventRepository.list(request.limit);

    return result;
  }
}
