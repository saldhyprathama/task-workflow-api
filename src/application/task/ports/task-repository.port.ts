import { Task } from "../../../domain/task/entities";
import type {
  TaskPriorityType,
  TaskStateType,
} from "../../../domain/task/value-objects";
import { TaskWithTimeline } from "../dto/get-task.dto";
import { ListTasksCursor } from "../dto/list-task.dto";

export interface FindTaskByIdInput {
  tenantId: string;
  workspaceId: string;
  taskId: string;
}

export interface FindTaskByIdWithTimelineInput {
  taskId: string;
}

export interface ListTasksInput {
  tenantId?: string;
  workspaceId: string;
  state?: TaskStateType;
  priority?: TaskPriorityType;
  assigneeId?: string;
  limit: number;
  cursor?: ListTasksCursor;
}

export interface ListTasksResult {
  tasks: Task[];
  nextCursor: ListTasksCursor | null;
}

export interface AssignTaskWithVersionInput {
  tenantId: string;
  workspaceId: string;
  taskId: string;
  assigneeId: string;
  expectedVersion: number;
  nextVersion: number;
  updatedAt: string;
}

export interface TransitionTaskWithVersionInput {
  tenantId: string;
  workspaceId: string;
  taskId: string;
  toState: "NEW" | "IN_PROGRESS" | "DONE" | "CANCELLED";
  expectedVersion: number;
  nextVersion: number;
  updatedAt: string;
}
export interface TaskRepositoryPort {
  create(task: Task): void;
  list(input: ListTasksInput): ListTasksResult;
  findById(input: FindTaskByIdInput): Task | null;
  assignWithVersion(input: AssignTaskWithVersionInput): boolean;
  transitionWithVersion(input: TransitionTaskWithVersionInput): boolean;
  findByIdWithTimeline(
    input: FindTaskByIdWithTimelineInput
  ): TaskWithTimeline | null;
}
