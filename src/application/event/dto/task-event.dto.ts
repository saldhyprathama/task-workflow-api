export interface TaskEventDto {
  eventId: string;
  taskId: string;
  tenantId: string;
  workspaceId: string;
  eventType: string;
  payload: Record<string, unknown>;
  version: number;
  createdAt: string;
}

export interface TaskEventRequestDto {
  limit: number;
}
