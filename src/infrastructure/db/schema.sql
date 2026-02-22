CREATE TABLE IF NOT EXISTS tasks (
  task_id       TEXT PRIMARY KEY,
  tenant_id     TEXT NOT NULL,
  workspace_id  TEXT NOT NULL,
  title         TEXT NOT NULL,
  priority      TEXT NOT NULL,
  state         TEXT NOT NULL,
  assignee_id   TEXT,
  version       INTEGER NOT NULL,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_tasks_tenant_workspace
  ON tasks(tenant_id, workspace_id);

CREATE INDEX IF NOT EXISTS idx_tasks_tenant_workspace_created
  ON tasks(tenant_id, workspace_id, created_at DESC, task_id DESC);

CREATE TABLE IF NOT EXISTS task_events (
  event_id      TEXT PRIMARY KEY,
  task_id       TEXT NOT NULL,
  tenant_id     TEXT NOT NULL,
  workspace_id  TEXT NOT NULL,
  event_type    TEXT NOT NULL,
  payload       TEXT NOT NULL,
  created_at    TEXT NOT NULL,
  FOREIGN KEY (task_id) REFERENCES tasks(task_id)
);

CREATE INDEX IF NOT EXISTS idx_task_events_task
  ON task_events(task_id, created_at DESC);

CREATE TABLE IF NOT EXISTS idempotency_keys (
  idempotency_key TEXT NOT NULL,
  tenant_id       TEXT NOT NULL,
  request_hash    TEXT NOT NULL,
  response_status INTEGER NOT NULL,
  response_body   TEXT NOT NULL,
  created_at      TEXT NOT NULL,
  PRIMARY KEY (idempotency_key, tenant_id)
);
