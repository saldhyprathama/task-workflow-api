import Database from "better-sqlite3";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { createInMemoryDatabase } from "../src/infrastructure/db";

describe("POST /v1/workspaces/:workspaceId/tasks", () => {
  let db: Database.Database;
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    db = createInMemoryDatabase();
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it("creates task with default priority MEDIUM", async () => {
    const response = await request(app)
      .post("/v1/workspaces/ws_1/tasks")
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "agent")
      .send({
        title: "Follow up customer",
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      tenant_id: "tenant_1",
      workspace_id: "ws_1",
      title: "Follow up customer",
      priority: "MEDIUM",
      state: "NEW",
      assignee_id: null,
      version: 1,
    });
    expect(response.body.task_id).toBeTypeOf("string");

    const taskCount = db
      .prepare("SELECT COUNT(*) AS count FROM tasks")
      .get() as {
      count: number;
    };

    expect(taskCount.count).toBe(1);
  });

  it("returns the same task when idempotency key is reused", async () => {
    const firstResponse = await request(app)
      .post("/v1/workspaces/ws_1/tasks")
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("Idempotency-Key", "create-001")
      .send({
        title: "Follow up customer",
        priority: "HIGH",
      });

    const secondResponse = await request(app)
      .post("/v1/workspaces/ws_1/tasks")
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("Idempotency-Key", "create-001")
      .send({
        title: "Follow up customer",
        priority: "HIGH",
      });

    expect(firstResponse.status).toBe(201);
    expect(secondResponse.status).toBe(201);
    expect(secondResponse.headers["x-idempotent-replay"]).toBe("true");
    expect(secondResponse.body.task_id).toBe(firstResponse.body.task_id);

    const taskCount = db
      .prepare("SELECT COUNT(*) AS count FROM tasks")
      .get() as {
      count: number;
    };
    const eventCount = db
      .prepare("SELECT COUNT(*) AS count FROM task_events")
      .get() as { count: number };

    expect(taskCount.count).toBe(1);
    expect(eventCount.count).toBe(1);
  });

  it("returns 409 when idempotency key is reused with different payload", async () => {
    await request(app)
      .post("/v1/workspaces/ws_1/tasks")
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("Idempotency-Key", "create-001")
      .send({
        title: "Follow up customer",
      });

    const conflictResponse = await request(app)
      .post("/v1/workspaces/ws_1/tasks")
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("Idempotency-Key", "create-001")
      .send({
        title: "Different payload",
      });

    expect(conflictResponse.status).toBe(409);
    expect(conflictResponse.body.code).toBe("CONFLICT");
  });
});
