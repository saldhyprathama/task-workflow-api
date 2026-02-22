import { Task } from "../../../domain/task/entities";

export interface FindTaskByIdInput {
  tenantId: string;
  workspaceId: string;
  taskId: string;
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
  findById(input: FindTaskByIdInput): Task | null;
  assignWithVersion(input: AssignTaskWithVersionInput): boolean;
  transitionWithVersion(input: TransitionTaskWithVersionInput): boolean;
}
