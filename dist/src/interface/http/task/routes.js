"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTaskRoutes = createTaskRoutes;
const express_1 = require("express");
const create_task_controller_1 = require("./controllers/create-task.controller");
function createTaskRoutes(dependencies) {
    const router = (0, express_1.Router)();
    router.post("/v1/workspaces/:workspaceId/tasks", (0, create_task_controller_1.createTaskController)({
        createTaskUseCase: dependencies.createTaskUseCase,
    }));
    return router;
}
