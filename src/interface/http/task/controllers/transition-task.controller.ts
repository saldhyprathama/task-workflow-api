import type { Request, RequestHandler } from "express";
import { transitionTaskSchema } from "../schemas/transition-task.schema";
import { TransitionTaskUseCase } from "../../../../application/task/use-cases/transition-task";
import { ValidationError } from "../../../../shared/app-error";

interface TransitionTaskControllerDependencies {
  transitionTaskUseCase: TransitionTaskUseCase;
}

export function transitionTaskController(
  dependencies: TransitionTaskControllerDependencies
): RequestHandler {
  return (req, res, next) => {
    try {
      const parsed = parseRequest(req);
      const result = dependencies.transitionTaskUseCase.execute({
        tenantId: parsed.headers.tenantId,
        workspaceId: parsed.params.workspaceId,
        taskId: parsed.params.taskId,
        role: parsed.headers.role,
        actorId: parsed.headers.userId,
        toState: parsed.body.to_state,
        ifMatchVersion: parsed.headers.ifMatchVersion,
      });

      res.status(200).json(result);
    } catch (error) {
      console.log("error", error);
      next(error);
    }
  };
}

function parseRequest(req: Request) {
  const parseResult = transitionTaskSchema.safeParse({
    params: {
      workspaceId: req.params.workspaceId,
      taskId: req.params.taskId,
    },
    headers: {
      tenantId: req.header("x-tenant-id"),
      role: req.header("x-role"),
      ifMatchVersion: req.header("if-match-version"),
      userId: req.header("x-user-id") ?? undefined,
    },
    body: req.body,
  });

  if (!parseResult.success) {
    throw new ValidationError(
      parseResult.error.issues[0]?.message ?? "Invalid request"
    );
  }

  return parseResult.data;
}
