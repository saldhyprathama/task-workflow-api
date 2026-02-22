import type { Request, RequestHandler } from "express";
import { ValidationError } from "../../../../shared/app-error";
import { GetTaskUseCase } from "../../../../application/task/use-cases/get-task";
import { getTaskSchema } from "../schemas/get-task.schema";

interface GetTaskControllerDependencies {
  getTaskUseCase: GetTaskUseCase;
}

export function getTaskController(
  dependencies: GetTaskControllerDependencies
): RequestHandler {
  return (req, res, next) => {
    try {
      const parsed = parseRequest(req);
      const result = dependencies.getTaskUseCase.execute({
        taskId: parsed.params.taskId,
      });

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}

function parseRequest(req: Request) {
  const parseResult = getTaskSchema.safeParse({
    params: {
      taskId: req.params.taskId,
    },
  });

  if (!parseResult.success) {
    throw new ValidationError(
      parseResult.error.issues[0]?.message ?? "Invalid request"
    );
  }

  return parseResult.data;
}
