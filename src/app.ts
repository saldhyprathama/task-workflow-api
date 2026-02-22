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
import { TaskEventRepository } from "./infrastructure/repositories/task-event-repository";
import { GetTaskUseCase } from "./application/task/use-cases/get-task";
import { ListTasksUseCase } from "./application/task/use-cases/list-task";
import { createEventRoutes } from "./interface/http/event/routes";
import { GetEventUseCase } from "./application/event/use-cases/get-event";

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
  const taskEventRepository = new TaskEventRepository(db);

  const createTaskUseCase = new CreateTaskUseCase({
    taskRepository,
    idempotencyRepository,
    transactionManager,
    taskEventRepository,
    requestHasher,
    idGenerator,
    clock,
  });

  const assignTaskUseCase = new AssignTaskUseCase({
    taskRepository,
    transactionManager,
    taskEventRepository,
    idGenerator,
    clock,
  });

  const transitionTaskUseCase = new TransitionTaskUseCase({
    taskRepository,
    transactionManager,
    taskEventRepository,
    stateMachine,
    idGenerator,
    clock,
  });

  const getTaskUseCase = new GetTaskUseCase({
    taskRepository,
  });

  const listTasksUseCase = new ListTasksUseCase({
    taskRepository,
  });

  const getEventUseCase = new GetEventUseCase({
    taskEventRepository,
  });

  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use(
    createTaskRoutes({
      createTaskUseCase,
      assignTaskUseCase,
      transitionTaskUseCase,
      getTaskUseCase,
      listTasksUseCase,
    }),
    createEventRoutes({
      getEventUseCase,
    })
  );

  app.use(errorHandler);

  return app;
}
