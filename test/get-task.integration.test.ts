import Database from "better-sqlite3";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { createInMemoryDatabase } from "../src/infrastructure/db";

describe("GET /v1/workspaces/:workspaceId/tasks/:taskId", () => {
  let db: Database.Database;
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    db = createInMemoryDatabase();
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it("returns task details with embedded timeline", async () => {
    const task = await createTask(app);

    const assignResponse = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${task.task_id}/assign`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("If-Match-Version", "1")
      .send({ assignee_id: "u_123" });

    expect(assignResponse.status).toBe(200);

    const transitionResponse = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${task.task_id}/transition`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "agent")
      .set("X-User-Id", "u_123")
      .set("If-Match-Version", "2")
      .send({ to_state: "IN_PROGRESS" });

    expect(transitionResponse.status).toBe(200);

    const getResponse = await request(app)
      .get(`/v1/workspaces/ws_1/tasks/${task.task_id}`)
      .set("X-Tenant-Id", "tenant_1");

    expect(getResponse.status).toBe(200);
    expect(Array.isArray(getResponse.body.timeline)).toBe(true);
  });

  it("returns 404 when task not found", async () => {
    const response = await request(app)
      .get("/v1/workspaces/ws_1/tasks/non-existent-task")
      .set("X-Tenant-Id", "tenant_1");

    expect(response.status).toBe(404);
    expect(response.body.code).toBe("NOT_FOUND");
  });

  it("returns only last 20 timeline events", async () => {
    const task = await createTask(app);

    let version = 1;
    for (let index = 0; index < 25; index += 1) {
      const assignResponse = await request(app)
        .post(`/v1/workspaces/ws_1/tasks/${task.task_id}/assign`)
        .set("X-Tenant-Id", "tenant_1")
        .set("X-Role", "manager")
        .set("If-Match-Version", String(version))
        .send({ assignee_id: `u_${index}` });

      expect(assignResponse.status).toBe(200);
      version += 1;
    }

    const getResponse = await request(app)
      .get(`/v1/workspaces/ws_1/tasks/${task.task_id}`)
      .set("X-Tenant-Id", "tenant_1");

    expect(getResponse.status).toBe(200);
    expect(getResponse.body.timeline.length).toBe(20);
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
