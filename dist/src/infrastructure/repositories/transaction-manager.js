"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionManager = void 0;
class TransactionManager {
    constructor(db) {
        this.db = db;
    }
    runInTransaction(operation) {
        const transaction = this.db.transaction(() => operation());
        return transaction();
    }
}
exports.TransactionManager = TransactionManager;
