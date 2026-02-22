import { Router } from "express";
import { CreateTaskUseCase } from "../../../application/task/use-cases/create-task";
import { createTaskController } from "./controllers/create-task.controller";

interface TaskRoutesDependencies {
  createTaskUseCase: CreateTaskUseCase;
}

export function createTaskRoutes(dependencies: TaskRoutesDependencies): Router {
  const router = Router();

  router.post(
    "/v1/workspaces/:workspaceId/tasks",
    createTaskController({
      createTaskUseCase: dependencies.createTaskUseCase,
    })
  );

  return router;
}
