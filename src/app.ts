import Database from "better-sqlite3";
import express from "express";
import { initializeDatabase } from "./infrastructure/db";
import { CreateTaskUseCase } from "./application/task/use-cases/create-task";
import { Sha256RequestHasher } from "./application/idempotency/servides/request-hasher";
import { IdempotencyRepository } from "./infrastructure/repositories/idempotency-repository";
import { TaskRepository } from "./infrastructure/repositories/task-repository";
import { TransactionManager } from "./infrastructure/repositories/transaction-manager";
import { UuidGenerator } from "./shared/id-generator";
import { SystemClock } from "./shared/clock";
import { createTaskRoutes } from "./interface/http/task/routes";
import { errorHandler } from "./interface/http/error-handler";
import { AssignTaskUseCase } from "./application/task/use-cases/assign-task";
import { TransitionTaskUseCase } from "./application/task/use-cases/transition-task";
import { TaskStateMachine } from "./domain/task/services/task-state.machine";

export function createApp(db: Database.Database): express.Application {
  initializeDatabase(db);
  const app = express();
  app.use(express.json());

  const taskRepository = new TaskRepository(db);
  const idempotencyRepository = new IdempotencyRepository(db);
  const transactionManager = new TransactionManager(db);
  const requestHasher = new Sha256RequestHasher();
  const idGenerator = new UuidGenerator();
  const clock = new SystemClock();
  const stateMachine = new TaskStateMachine();

  const createTaskUseCase = new CreateTaskUseCase({
    taskRepository,
    idempotencyRepository,
    transactionManager,
    requestHasher,
    idGenerator,
    clock,
  });

  const assignTaskUseCase = new AssignTaskUseCase({
    taskRepository,
    transactionManager,
    idGenerator,
    clock,
  });

  const transitionTaskUseCase = new TransitionTaskUseCase({
    taskRepository,
    transactionManager,
    stateMachine,
    idGenerator,
    clock,
  });

  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use(
    createTaskRoutes({
      createTaskUseCase,
      assignTaskUseCase,
      transitionTaskUseCase,
    })
  );

  app.use(errorHandler);

  return app;
}
