import { Router } from "express";
import { CreateTaskUseCase } from "../../../application/task/use-cases/create-task";
import { createTaskController } from "./controllers/create-task.controller";
import { assignTaskController } from "./controllers/assign-task.controller";
import { AssignTaskUseCase } from "../../../application/task/use-cases/assign-task";

interface TaskRoutesDependencies {
  createTaskUseCase: CreateTaskUseCase;
  assignTaskUseCase: AssignTaskUseCase;
}

export function createTaskRoutes(dependencies: TaskRoutesDependencies): Router {
  const router = Router();

  router.post(
    "/v1/workspaces/:workspaceId/tasks",
    createTaskController({
      createTaskUseCase: dependencies.createTaskUseCase,
    })
  );

  router.post(
    "/v1/workspaces/:workspaceId/tasks/:taskId/assign",
    assignTaskController({
      assignTaskUseCase: dependencies.assignTaskUseCase,
    })
  );

  return router;
}
