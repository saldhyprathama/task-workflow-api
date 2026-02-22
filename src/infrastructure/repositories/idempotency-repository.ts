import Database from "better-sqlite3";
import {
  IdempotencyRecord,
  IdempotencyRepositoryPort,
  SaveIdempotencyRecordInput,
} from "../../application/idempotency/ports/idempotency-repository.port";

interface IdempotencyRow {
  idempotency_key: string;
  tenant_id: string;
  request_hash: string;
  response_status: number;
  response_body: string;
  created_at: string;
}

export class IdempotencyRepository implements IdempotencyRepositoryPort {
  private readonly db: Database.Database;

  constructor(db: Database.Database) {
    this.db = db;
  }

  findByKey(tenantId: string, idempotencyKey: string): IdempotencyRecord | null {
    const statement = this.db.prepare(`
      SELECT
        idempotency_key,
        tenant_id,
        request_hash,
        response_status,
        response_body,
        created_at
      FROM idempotency_keys
      WHERE tenant_id = ? AND idempotency_key = ?
    `);

    const row = statement.get(tenantId, idempotencyKey) as IdempotencyRow | undefined;

    if (!row) {
      return null;
    }

    return {
      idempotencyKey: row.idempotency_key,
      tenantId: row.tenant_id,
      requestHash: row.request_hash,
      responseStatus: row.response_status,
      responseBody: row.response_body,
      createdAt: row.created_at,
    };
  }

  save(record: SaveIdempotencyRecordInput): void {
    const statement = this.db.prepare(`
      INSERT INTO idempotency_keys (
        idempotency_key,
        tenant_id,
        request_hash,
        response_status,
        response_body,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);

    statement.run(
      record.idempotencyKey,
      record.tenantId,
      record.requestHash,
      record.responseStatus,
      record.responseBody,
      new Date().toISOString()
    );
  }
}
