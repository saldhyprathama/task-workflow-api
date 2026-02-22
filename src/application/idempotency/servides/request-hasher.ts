import { createHash } from "crypto";

export interface RequestHasher {
  hash(payload: unknown): string;
}

export class Sha256RequestHasher implements RequestHasher {
  hash(payload: unknown): string {
    const normalized = JSON.stringify(payload);
    return createHash("sha256").update(normalized).digest("hex");
  }
}
