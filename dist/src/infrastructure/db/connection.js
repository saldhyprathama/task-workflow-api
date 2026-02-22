"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDatabase = createDatabase;
exports.createInMemoryDatabase = createInMemoryDatabase;
exports.initializeDatabase = initializeDatabase;
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
function createDatabase(dbPath) {
    const resolvedPath = dbPath ?? path_1.default.resolve(process.cwd(), "data", "tasks.db");
    const dir = path_1.default.dirname(resolvedPath);
    if (!fs_1.default.existsSync(dir)) {
        fs_1.default.mkdirSync(dir, { recursive: true });
    }
    const db = new better_sqlite3_1.default(resolvedPath);
    configureDatabase(db);
    return db;
}
function createInMemoryDatabase() {
    const db = new better_sqlite3_1.default(":memory:");
    configureDatabase(db);
    return db;
}
function initializeDatabase(db) {
    const schemaPath = path_1.default.resolve(__dirname, "schema.sql");
    const schemaSql = fs_1.default.readFileSync(schemaPath, "utf8");
    db.exec(schemaSql);
}
function configureDatabase(db) {
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
}
