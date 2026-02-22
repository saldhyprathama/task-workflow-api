import type {
  TaskPriorityType,
  UserRoleType,
} from "../../../domain/task/value-objects";

export interface CreateTaskRequest {
  tenantId: string;
  workspaceId: string;
  role: UserRoleType;
  idempotencyKey?: string;
  title: string;
  priority?: TaskPriorityType;
}

export interface CreateTaskResponse {
  task_id: string;
  tenant_id: string;
  workspace_id: string;
  title: string;
  priority: TaskPriorityType;
  state: "NEW";
  assignee_id: null;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskResult {
  statusCode: number;
  data: CreateTaskResponse;
  idempotentReplay: boolean;
}
