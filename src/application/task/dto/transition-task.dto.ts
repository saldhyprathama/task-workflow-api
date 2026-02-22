import {
  TaskStateType,
  UserRoleType,
} from "../../../domain/task/value-objects";

export interface TransitionTaskRequest {
  tenantId: string;
  workspaceId: string;
  taskId: string;
  role: UserRoleType;
  actorId?: string;
  toState: TaskStateType;
  ifMatchVersion: number;
}

export interface TransitionTaskResponse {
  task_id: string;
  tenant_id: string;
  workspace_id: string;
  title: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  state: "NEW" | "IN_PROGRESS" | "DONE" | "CANCELLED";
  assignee_id: string | null;
  version: number;
  created_at: string;
  updated_at: string;
}
