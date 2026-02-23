# Task Workflow API

## Tech Stack
- **Node.js** (TypeScript)
- **Express** (HTTP server)
- **better-sqlite3** (SQLite database)
- **Vitest** (Testing)

## How to Run
1. Install dependencies:
   ```sh
   npm install
   ```
2. Start the server:
   ```sh
   npm start
   ```
   The server will run on `http://localhost:3000` by default.

## How to Test
Run all integration and unit tests:
```sh
npm test
```

## Sample cURL Commands

### Create Task
```sh
curl --location 'http://localhost:3000/v1/workspaces/ws_2/tasks' \
--header 'Content-Type: application/json' \
--header 'X-Tenant-Id: tenant_2' \
--header 'X-Role: manager' \
--data '{
    "title": "Follow up pt mitra perkasa",
    "priority": "HIGH"
}'
```

### Assign Task
```sh
curl --location 'http://localhost:3000/v1/workspaces/ws_2/tasks/<task_id>/assign' \
--header 'Content-Type: application/json' \
--header 'X-Tenant-Id: tenant_2' \
--header 'X-Role: manager' \
--header 'If-Match-Version: 1' \
--data '{
    "assignee_id": "u_123"
}'
```

### Transition State (with Role Rules)
```sh
curl --location 'http://localhost:3000/v1/workspaces/ws_2/tasks/<task_id>/transition' \
--header 'Content-Type: application/json' \
--header 'X-Tenant-Id: tenant_2' \
--header 'X-Role: agent' \
--header 'If-Match-Version: 3' \
--header 'X-User-Id: u_123' \
--data '{
    "to_state": "IN_PROGRESS"
}'
```

### Get Task Details
```sh
curl --location 'http://localhost:3000/v1/workspaces/ws_2/tasks/<task_id>' \
--header 'Content-Type: application/json'
```

### List Tasks (with filters and cursor)
```sh
curl --location 'http://localhost:3000/v1/workspaces/ws_2/tasks?state=NEW&assignee_id=u_123&limit=1&cursor=<cursor>' \
--header 'Content-Type: application/json'
```

### List Events
```sh
curl --location 'http://localhost:3000/v1/events?limit=1'
```

## Brief Notes

### State Machine + Authorization
- Task state transitions are managed by a state machine service, enforcing valid transitions (e.g., NEW → IN_PROGRESS).
- Authorization is enforced by checking user roles (e.g., only managers can assign, only agents can transition certain states).

### Idempotency + Optimistic Locking
- Idempotency is handled using an `idempotency_keys` table. Each request can be uniquely identified and safely retried.
- Optimistic locking is implemented using a `version` field on tasks. The `If-Match-Version` header must match the current version to update, preventing lost updates.

### Outbox Events
- All task changes (create, assign, transition) emit events stored in the `task_events` table (outbox pattern).
- These events can be polled or processed asynchronously to ensure reliable integration with external systems.
