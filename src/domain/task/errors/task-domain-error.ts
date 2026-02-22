export class TaskDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TaskDomainError";
  }
}
