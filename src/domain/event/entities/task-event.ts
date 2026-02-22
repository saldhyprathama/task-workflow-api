export const TaskEventType = {
  TASK_CREATED: "TaskCreated",
  TASK_ASSIGNED: "TaskAssigned",
  TASK_STATE_CHANGED: "TaskStateChanged",
} as const;

export type TaskEventType = (typeof TaskEventType)[keyof typeof TaskEventType];

export interface TaskEventProps {
  eventId: string;
  taskId: string;
  tenantId: string;
  workspaceId: string;
  eventType: TaskEventType;
  payload: string;
  createdAt: string;
}

export class TaskEvent {
  public readonly eventId: string;
  public readonly taskId: string;
  public readonly tenantId: string;
  public readonly workspaceId: string;
  public readonly eventType: TaskEventType;
  public readonly payload: string;
  public readonly createdAt: string;

  constructor(props: TaskEventProps) {
    this.eventId = props.eventId;
    this.taskId = props.taskId;
    this.tenantId = props.tenantId;
    this.workspaceId = props.workspaceId;
    this.eventType = props.eventType;
    this.payload = props.payload;
    this.createdAt = props.createdAt;
  }
}
