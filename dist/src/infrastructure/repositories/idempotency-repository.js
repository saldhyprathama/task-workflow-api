"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IdempotencyRepository = void 0;
class IdempotencyRepository {
    constructor(db) {
        this.db = db;
    }
    findByKey(tenantId, idempotencyKey) {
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
        const row = statement.get(tenantId, idempotencyKey);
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
    save(record) {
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
        statement.run(record.idempotencyKey, record.tenantId, record.requestHash, record.responseStatus, record.responseBody, new Date().toISOString());
    }
}
exports.IdempotencyRepository = IdempotencyRepository;
