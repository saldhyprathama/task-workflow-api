import { TaskPriority, TaskState } from "../value-objects";

export interface TaskProps {
  taskId: string;
  tenantId: string;
  workspaceId: string;
  title: string;
  priority: TaskPriority;
  state: TaskState;
  assigneeId: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
}

interface CreateTaskProps {
  taskId: string;
  tenantId: string;
  workspaceId: string;
  title: string;
  priority: TaskPriority;
  now: string;
}

export class Task {
  public readonly taskId: string;
  public readonly tenantId: string;
  public readonly workspaceId: string;
  public readonly title: string;
  public readonly priority: TaskPriority;
  public readonly state: TaskState;
  public readonly assigneeId: string | null;
  public readonly version: number;
  public readonly createdAt: string;
  public readonly updatedAt: string;

  constructor(props: TaskProps) {
    this.taskId = props.taskId;
    this.tenantId = props.tenantId;
    this.workspaceId = props.workspaceId;
    this.title = props.title;
    this.priority = props.priority;
    this.state = props.state;
    this.assigneeId = props.assigneeId;
    this.version = props.version;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  static create(props: CreateTaskProps): Task {
    const normalizedTitle = props.title.trim();

    return new Task({
      taskId: props.taskId,
      tenantId: props.tenantId,
      workspaceId: props.workspaceId,
      title: normalizedTitle,
      priority: props.priority,
      state: TaskState.NEW,
      assigneeId: null,
      version: 1,
      createdAt: props.now,
      updatedAt: props.now,
    });
  }

  assign(assigneeId: string, now: string): Task {
    return new Task({
      taskId: this.taskId,
      tenantId: this.tenantId,
      workspaceId: this.workspaceId,
      title: this.title,
      priority: this.priority,
      state: this.state,
      assigneeId,
      version: this.version + 1,
      createdAt: this.createdAt,
      updatedAt: now,
    });
  }

  transitionTo(toState: TaskState, now: string): Task {
    return new Task({
      taskId: this.taskId,
      tenantId: this.tenantId,
      workspaceId: this.workspaceId,
      title: this.title,
      priority: this.priority,
      state: toState,
      assigneeId: this.assigneeId,
      version: this.version + 1,
      createdAt: this.createdAt,
      updatedAt: now,
    });
  }
}
