import Database from "better-sqlite3";
import type { TransactionManagerPort } from "../../shared/transaction-manager.port";

export class TransactionManager implements TransactionManagerPort {
  private readonly db: Database.Database;

  constructor(db: Database.Database) {
    this.db = db;
  }

  runInTransaction<T>(operation: () => T): T {
    const transaction = this.db.transaction(() => operation());
    return transaction();
  }
}
