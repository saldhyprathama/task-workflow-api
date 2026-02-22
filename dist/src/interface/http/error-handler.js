"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const task_domain_error_1 = require("../../domain/task/errors/task-domain-error");
const app_error_1 = require("../../shared/app-error");
const errorHandler = (error, _req, res, _next) => {
    if (error instanceof app_error_1.AppError) {
        res.status(error.statusCode).json({
            code: error.code,
            message: error.message,
        });
        return;
    }
    if (error instanceof task_domain_error_1.TaskDomainError) {
        res.status(409).json({
            code: "TASK_DOMAIN_ERROR",
            message: error.message,
        });
        return;
    }
    res.status(500).json({
        code: "INTERNAL_SERVER_ERROR",
        message: "Unexpected error",
    });
};
exports.errorHandler = errorHandler;
