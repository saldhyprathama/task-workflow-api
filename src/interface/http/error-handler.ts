import type { ErrorRequestHandler } from "express";
import { TaskDomainError } from "../../domain/task/errors/task-domain-error";
import { AppError } from "../../shared/app-error";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      code: error.code,
      message: error.message,
    });
    return;
  }

  if (error instanceof TaskDomainError) {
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
