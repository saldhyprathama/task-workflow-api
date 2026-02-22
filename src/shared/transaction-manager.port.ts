export interface TransactionManagerPort {
  runInTransaction<T>(operation: () => T): T;
}
