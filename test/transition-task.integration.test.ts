import Database from "better-sqlite3";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { createInMemoryDatabase } from "../src/infrastructure/db";

describe("POST /v1/workspaces/:workspaceId/tasks/:taskId/transition", () => {
  let db: Database.Database;
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    db = createInMemoryDatabase();
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it("manager can cancel NEW task", async () => {
    const task = await createTask(app);

    const response = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${task.task_id}/transition`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("If-Match-Version", "1")
      .send({ to_state: "CANCELLED" });

    expect(response.status).toBe(200);
    expect(response.body.state).toBe("CANCELLED");
    expect(response.body.version).toBe(2);

    const stateRow = db
      .prepare("SELECT state, version FROM tasks WHERE task_id = ?")
      .get(task.task_id) as { state: string; version: number };

    expect(stateRow.state).toBe("CANCELLED");
    expect(stateRow.version).toBe(2);

    const lastEvent = db
      .prepare(
        "SELECT event_type FROM task_events WHERE task_id = ? ORDER BY created_at DESC LIMIT 1"
      )
      .get(task.task_id) as { event_type: string };

    expect(lastEvent.event_type).toBe("TaskStateChanged");
  });

  it("returns 409 for invalid transition", async () => {
    const task = await createTask(app);

    const response = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${task.task_id}/transition`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "agent")
      .set("X-User-Id", "u_123")
      .set("If-Match-Version", "1")
      .send({ to_state: "DONE" });

    expect(response.status).toBe(409);
    expect(response.body.code).toBe("TASK_DOMAIN_ERROR");
  });

  it("returns 403 when agent completes task not assigned to them", async () => {
    const task = await createTask(app);

    const assigned = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${task.task_id}/assign`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("If-Match-Version", "1")
      .send({ assignee_id: "u_123" });

    expect(assigned.status).toBe(200);

    const started = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${task.task_id}/transition`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "agent")
      .set("X-User-Id", "u_123")
      .set("If-Match-Version", "2")
      .send({ to_state: "IN_PROGRESS" });

    expect(started.status).toBe(200);

    const response = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${task.task_id}/transition`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "agent")
      .set("X-User-Id", "u_999")
      .set("If-Match-Version", "3")
      .send({ to_state: "DONE" });

    expect(response.status).toBe(403);
    expect(response.body.code).toBe("AUTHORIZATION_ERROR");
  });

  it("returns 409 on If-Match-Version mismatch", async () => {
    const task = await createTask(app);

    const response = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${task.task_id}/transition`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("If-Match-Version", "999")
      .send({ to_state: "CANCELLED" });

    expect(response.status).toBe(409);
    expect(response.body.code).toBe("CONFLICT");
    expect(response.body.message).toBe("Version mismatch");
  });

  it("returns 400 when agent transition misses X-User-Id header", async () => {
    const task = await createTask(app);

    const assigned = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${task.task_id}/assign`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("If-Match-Version", "1")
      .send({ assignee_id: "u_123" });

    expect(assigned.status).toBe(200);

    const response = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${task.task_id}/transition`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "agent")
      .set("If-Match-Version", "2")
      .send({ to_state: "IN_PROGRESS" });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe("VALIDATION_ERROR");
  });
});

async function createTask(app: ReturnType<typeof createApp>) {
  const response = await request(app)
    .post("/v1/workspaces/ws_1/tasks")
    .set("X-Tenant-Id", "tenant_1")
    .set("X-Role", "manager")
    .send({ title: "Follow up customer" });

  expect(response.status).toBe(201);
  return response.body as { task_id: string };
}
