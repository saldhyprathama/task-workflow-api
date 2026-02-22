"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTaskRoutes = createTaskRoutes;
const express_1 = require("express");
const create_task_controller_1 = require("./controllers/create-task.controller");
const assign_task_controller_1 = require("./controllers/assign-task.controller");
const transition_task_controller_1 = require("./controllers/transition-task.controller");
const get_task_controller_1 = require("./controllers/get-task.controller");
const list_task_controller_1 = require("./controllers/list-task.controller");
function createTaskRoutes(dependencies) {
    const router = (0, express_1.Router)();
    router.get("/v1/workspaces/:workspaceId/tasks", (0, list_task_controller_1.listTaskController)({
        listTasksUseCase: dependencies.listTasksUseCase,
    }));
    router.get("/v1/workspaces/:workspaceId/tasks/:taskId", (0, get_task_controller_1.getTaskController)({
        getTaskUseCase: dependencies.getTaskUseCase,
    }));
    router.post("/v1/workspaces/:workspaceId/tasks", (0, create_task_controller_1.createTaskController)({
        createTaskUseCase: dependencies.createTaskUseCase,
    }));
    router.post("/v1/workspaces/:workspaceId/tasks/:taskId/assign", (0, assign_task_controller_1.assignTaskController)({
        assignTaskUseCase: dependencies.assignTaskUseCase,
    }));
    router.post("/v1/workspaces/:workspaceId/tasks/:taskId/transition", (0, transition_task_controller_1.transitionTaskController)({
        transitionTaskUseCase: dependencies.transitionTaskUseCase,
    }));
    return router;
}
