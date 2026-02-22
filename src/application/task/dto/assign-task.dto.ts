import type { UserRoleType } from "../../../domain/task/value-objects";

export interface AssignTaskRequest {
  tenantId: string;
  workspaceId: string;
  taskId: string;
  role: UserRoleType;
  assigneeId: string;
  ifMatchVersion: number;
}

export interface AssignTaskResponse {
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
