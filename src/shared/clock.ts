export interface Clock {
  nowIsoString(): string;
}

export class SystemClock implements Clock {
  nowIsoString(): string {
    return new Date().toISOString();
  }
}
