import type {
  TaskPriorityType,
  TaskStateType,
} from "../../../domain/task/value-objects";

export interface ListTasksRequest {
  tenantId?: string;
  workspaceId: string;
  state?: TaskStateType;
  priority?: TaskPriorityType;
  assigneeId?: string;
  limit: number;
  cursor?: string;
}

export interface ListTasksCursor {
  createdAt: string;
  taskId: string;
}

export interface ListTaskItem {
  task_id: string;
  tenant_id: string;
  workspace_id: string;
  title: string;
  priority: TaskPriorityType;
  state: TaskStateType;
  assignee_id: string | null;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface ListTasksResponse {
  items: ListTaskItem[];
  next_cursor: string | null;
}
