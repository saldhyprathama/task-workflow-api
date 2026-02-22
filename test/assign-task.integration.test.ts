import Database from "better-sqlite3";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { createInMemoryDatabase } from "../src/infrastructure/db";

describe("POST /v1/workspaces/:workspaceId/tasks/:taskId/assign", () => {
  let db: Database.Database;
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    db = createInMemoryDatabase();
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it("assigns task when requester is manager and version matches", async () => {
    const created = await createTask(app);

    const response = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${created.task_id}/assign`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("If-Match-Version", "1")
      .send({
        assignee_id: "u_123",
      });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      task_id: created.task_id,
      assignee_id: "u_123",
      version: 2,
      state: "NEW",
    });

    const row = db
      .prepare(
        "SELECT assignee_id, version FROM tasks WHERE task_id = ? LIMIT 1"
      )
      .get(created.task_id) as { assignee_id: string; version: number };

    expect(row.assignee_id).toBe("u_123");
    expect(row.version).toBe(2);

    const lastEvent = db
      .prepare(
        "SELECT event_type FROM task_events WHERE task_id = ? ORDER BY created_at DESC LIMIT 1"
      )
      .get(created.task_id) as { event_type: string };

    expect(lastEvent.event_type).toBe("TaskAssigned");
  });

  it("returns 403 when requester is not manager", async () => {
    const created = await createTask(app);

    const response = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${created.task_id}/assign`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "agent")
      .set("If-Match-Version", "1")
      .send({
        assignee_id: "u_123",
      });

    expect(response.status).toBe(403);
    expect(response.body.code).toBe("AUTHORIZATION_ERROR");
  });

  it("returns 409 on optimistic locking mismatch", async () => {
    const created = await createTask(app);

    const response = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${created.task_id}/assign`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("If-Match-Version", "999")
      .send({
        assignee_id: "u_123",
      });

    expect(response.status).toBe(409);
    expect(response.body.code).toBe("CONFLICT");
    expect(response.body.message).toBe("Version mismatch");
  });

  it("returns 400 when If-Match-Version header is missing", async () => {
    const created = await createTask(app);

    const response = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${created.task_id}/assign`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .send({
        assignee_id: "u_123",
      });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe("VALIDATION_ERROR");
  });

  it("returns 409 when task state is DONE", async () => {
    const created = await createTask(app);

    db.prepare("UPDATE tasks SET state = ?, version = ? WHERE task_id = ?").run(
      "DONE",
      2,
      created.task_id
    );

    const response = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${created.task_id}/assign`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("If-Match-Version", "2")
      .send({
        assignee_id: "u_123",
      });

    expect(response.status).toBe(409);
    expect(response.body.code).toBe("CONFLICT");
    expect(response.body.message).toBe(
      "Task can only be assigned when state is NEW or IN_PROGRESS"
    );
  });

  it("allows reassignment while state is IN_PROGRESS", async () => {
    const created = await createTask(app);

    const firstAssign = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${created.task_id}/assign`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("If-Match-Version", "1")
      .send({
        assignee_id: "u_123",
      });

    expect(firstAssign.status).toBe(200);

    db.prepare("UPDATE tasks SET state = ? WHERE task_id = ?").run(
      "IN_PROGRESS",
      created.task_id
    );

    const secondAssign = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${created.task_id}/assign`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("If-Match-Version", "2")
      .send({
        assignee_id: "u_456",
      });

    expect(secondAssign.status).toBe(200);
    expect(secondAssign.body.assignee_id).toBe("u_456");
    expect(secondAssign.body.version).toBe(3);
    expect(secondAssign.body.state).toBe("IN_PROGRESS");
  });
});

async function createTask(app: ReturnType<typeof createApp>) {
  const response = await request(app)
    .post("/v1/workspaces/ws_1/tasks")
    .set("X-Tenant-Id", "tenant_1")
    .set("X-Role", "manager")
    .send({
      title: "Follow up customer",
    });

  expect(response.status).toBe(201);
  return response.body as { task_id: string };
}
