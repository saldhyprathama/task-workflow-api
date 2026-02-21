import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

export function createDatabase(dbPath?: string): Database.Database {
  const resolvedPath =
    dbPath ?? path.resolve(process.cwd(), "data", "tasks.db");

  const dir = path.dirname(resolvedPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new Database(resolvedPath);
  configureDatabase(db);
  return db;
}

export function createInMemoryDatabase(): Database.Database {
  const db = new Database(":memory:");
  configureDatabase(db);
  return db;
}

export function initializeDatabase(db: Database.Database): void {
  const schemaPath = path.resolve(__dirname, "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");
  db.exec(schemaSql);
}

function configureDatabase(db: Database.Database): void {
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
}
