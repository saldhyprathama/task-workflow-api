import Database from "better-sqlite3";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { createInMemoryDatabase } from "../src/infrastructure/db";

describe("GET /v1/workspaces/:workspaceId/tasks", () => {
  let db: Database.Database;
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    db = createInMemoryDatabase();
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it("filters tasks by state and assignee_id", async () => {
    const taskOne = await createTask(app, "task one");
    const taskTwo = await createTask(app, "task two");
    await createTask(app, "task three");

    const assignOne = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${taskOne.task_id}/assign`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("If-Match-Version", "1")
      .send({ assignee_id: "u_123" });

    expect(assignOne.status).toBe(200);

    const startOne = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${taskOne.task_id}/transition`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "agent")
      .set("X-User-Id", "u_123")
      .set("If-Match-Version", "2")
      .send({ to_state: "IN_PROGRESS" });

    expect(startOne.status).toBe(200);

    const assignTwo = await request(app)
      .post(`/v1/workspaces/ws_1/tasks/${taskTwo.task_id}/assign`)
      .set("X-Tenant-Id", "tenant_1")
      .set("X-Role", "manager")
      .set("If-Match-Version", "1")
      .send({ assignee_id: "u_123" });

    expect(assignTwo.status).toBe(200);

    const response = await request(app)
      .get("/v1/workspaces/ws_1/tasks")
      .query({ state: "NEW", assignee_id: "u_123", limit: 20 })
      .set("X-Tenant-Id", "tenant_1");

    expect(response.status).toBe(200);
    console.log("response.body=>", response.body);
    expect(response.body.items[0].task_id).toBe(taskTwo.task_id);
    expect(response.body.items[0].state).toBe("NEW");
    expect(response.body.items[0].assignee_id).toBe("u_123");
  });

  it("supports cursor pagination", async () => {
    const createdIds: string[] = [];

    for (let index = 0; index < 5; index += 1) {
      const task = await createTask(app, `task-${index}`);
      createdIds.push(task.task_id);
    }

    const seenIds = new Set<string>();
    let cursor: string | null = null;

    for (let page = 0; page < 10; page += 1) {
      const response = await request(app)
        .get("/v1/workspaces/ws_1/tasks")
        .query({ limit: 2, ...(cursor ? { cursor } : {}) })
        .set("X-Tenant-Id", "tenant_1");

      expect(response.status).toBe(200);
      expect(response.body.items.length).toBeLessThanOrEqual(2);

      for (const task of response.body.items as Array<{ task_id: string }>) {
        seenIds.add(task.task_id);
      }

      cursor = response.body.next_cursor as string | null;
      if (!cursor) {
        break;
      }
    }

    expect(seenIds.size).toBe(createdIds.length);
  });

  it("returns 400 when cursor is invalid", async () => {
    await createTask(app, "task one");

    const response = await request(app)
      .get("/v1/workspaces/ws_1/tasks")
      .query({ cursor: "not-a-valid-cursor", limit: 2 })
      .set("X-Tenant-Id", "tenant_1");

    expect(response.status).toBe(400);
    expect(response.body.code).toBe("VALIDATION_ERROR");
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
