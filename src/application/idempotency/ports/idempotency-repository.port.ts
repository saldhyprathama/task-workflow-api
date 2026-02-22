export interface IdempotencyRecord {
  idempotencyKey: string;
  tenantId: string;
  requestHash: string;
  responseStatus: number;
  responseBody: string;
  createdAt: string;
}

export interface SaveIdempotencyRecordInput {
  idempotencyKey: string;
  tenantId: string;
  requestHash: string;
  responseStatus: number;
  responseBody: string;
}

export interface IdempotencyRepositoryPort {
  findByKey(tenantId: string, idempotencyKey: string): IdempotencyRecord | null;
  save(record: SaveIdempotencyRecordInput): void;
}
