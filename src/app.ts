import Database from "better-sqlite3";
import express from "express";
import { initializeDatabase } from "./infrastructure/db";

export function createApp(db: Database.Database): express.Application {
  initializeDatabase(db);
  const app = express();
  app.use(express.json());

  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
  });

  return app;
}
