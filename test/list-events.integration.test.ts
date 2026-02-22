import Database from "better-sqlite3";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { createInMemoryDatabase } from "../src/infrastructure/db";

describe("GET /v1/events", () => {
  let db: Database.Database;
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    db = createInMemoryDatabase();
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it("returns events with default limit", async () => {
    const task = await createTask(app, "event task");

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

    const response = await request(app).get("/v1/events");

    expect(response.status).toBe(200);
  });

  it("returns 400 when limit is invalid", async () => {
    await createTask(app, "event task");

    const response = await request(app)
      .get("/v1/events")
      .query({ limit: "abc" });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe("VALIDATION_ERROR");
  });

  it("returns 200 when limit is valid", async () => {
    await createTask(app, "event task");

    const response = await request(app).get("/v1/events").query({ limit: 2 });

    expect(response.status).toBe(200);
  });
});

async function createTask(app: ReturnType<typeof createApp>, title: string) {
  const response = await request(app)
    .post("/v1/workspaces/ws_1/tasks")
    .set("X-Tenant-Id", "tenant_1")
    .set("X-Role", "manager")
    .send({ title });

  expect(response.status).toBe(201);
  return response.body as { task_id: string };
}
