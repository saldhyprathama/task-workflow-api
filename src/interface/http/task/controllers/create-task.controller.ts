import type { Request, RequestHandler } from "express";
import { CreateTaskUseCase } from "../../../../application/task/use-cases/create-task";
import { ValidationError } from "../../../../shared/app-error";
import { createTaskSchema } from "../schemas/create-task.schema";

interface CreateTaskControllerDependencies {
  createTaskUseCase: CreateTaskUseCase;
}

export function createTaskController(
  dependencies: CreateTaskControllerDependencies
): RequestHandler {
  return (req, res, next) => {
    try {
      const parsed = parseRequest(req);
      const result = dependencies.createTaskUseCase.execute({
        tenantId: parsed.headers.tenantId,
        workspaceId: parsed.params.workspaceId,
        role: parsed.headers.role,
        idempotencyKey: parsed.headers.idempotencyKey,
        title: parsed.body.title,
        priority: parsed.body.priority,
      });

      if (result.idempotentReplay) {
        res.setHeader("X-Idempotent-Replay", "true");
      }

      res.status(result.statusCode).json(result.data);
    } catch (error) {
      console.log("error", error);
      next(error);
    }
  };
}

function parseRequest(req: Request) {
  const parseResult = createTaskSchema.safeParse({
    params: {
      workspaceId: req.params.workspaceId,
    },
    headers: {
      tenantId: req.header("x-tenant-id"),
      role: req.header("x-role"),
      idempotencyKey: req.header("idempotency-key") ?? undefined,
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
