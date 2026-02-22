import { TaskDomainError } from "../errors/task-domain-error";
import { TaskState } from "../value-objects";

const allowedTransitions: Record<TaskState, TaskState[]> = {
  [TaskState.NEW]: [TaskState.IN_PROGRESS, TaskState.CANCELLED],
  [TaskState.IN_PROGRESS]: [TaskState.DONE, TaskState.CANCELLED],
  [TaskState.DONE]: [],
  [TaskState.CANCELLED]: [],
};

export class TaskStateMachine {
  canTransition(from: TaskState, to: TaskState): boolean {
    return allowedTransitions[from].includes(to);
  }

  assertTransition(from: TaskState, to: TaskState): void {
    if (!this.canTransition(from, to)) {
      throw new TaskDomainError(`Invalid transition: ${from} -> ${to}`);
    }
  }
}
