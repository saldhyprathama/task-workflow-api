import { Router } from "express";
import { CreateTaskUseCase } from "../../../application/task/use-cases/create-task";
import { createTaskController } from "./controllers/create-task.controller";
import { assignTaskController } from "./controllers/assign-task.controller";
import { AssignTaskUseCase } from "../../../application/task/use-cases/assign-task";
import { transitionTaskController } from "./controllers/transition-task.controller";
import { TransitionTaskUseCase } from "../../../application/task/use-cases/transition-task";

interface TaskRoutesDependencies {
  createTaskUseCase: CreateTaskUseCase;
  assignTaskUseCase: AssignTaskUseCase;
  transitionTaskUseCase: TransitionTaskUseCase;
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

  router.post(
    "/v1/workspaces/:workspaceId/tasks/:taskId/transition",
    transitionTaskController({
      transitionTaskUseCase: dependencies.transitionTaskUseCase,
    })
  );

  return router;
}
