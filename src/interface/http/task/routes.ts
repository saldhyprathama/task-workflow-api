import { Router } from "express";
import { CreateTaskUseCase } from "../../../application/task/use-cases/create-task";
import { createTaskController } from "./controllers/create-task.controller";
import { assignTaskController } from "./controllers/assign-task.controller";
import { AssignTaskUseCase } from "../../../application/task/use-cases/assign-task";
import { transitionTaskController } from "./controllers/transition-task.controller";
import { TransitionTaskUseCase } from "../../../application/task/use-cases/transition-task";
import { getTaskController } from "./controllers/get-task.controller";
import { GetTaskUseCase } from "../../../application/task/use-cases/get-task";
import { listTaskController } from "./controllers/list-task.controller";
import { ListTasksUseCase } from "../../../application/task/use-cases/list-task";

interface TaskRoutesDependencies {
  createTaskUseCase: CreateTaskUseCase;
  assignTaskUseCase: AssignTaskUseCase;
  transitionTaskUseCase: TransitionTaskUseCase;
  getTaskUseCase: GetTaskUseCase;
  listTasksUseCase: ListTasksUseCase;
}

export function createTaskRoutes(dependencies: TaskRoutesDependencies): Router {
  const router = Router();

  router.get(
    "/v1/workspaces/:workspaceId/tasks",
    listTaskController({
      listTasksUseCase: dependencies.listTasksUseCase,
    })
  );

  router.get(
    "/v1/workspaces/:workspaceId/tasks/:taskId",
    getTaskController({
      getTaskUseCase: dependencies.getTaskUseCase,
    })
  );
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
