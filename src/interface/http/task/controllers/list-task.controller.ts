import type { Request, RequestHandler } from "express";
import { ValidationError } from "../../../../shared/app-error";
import { ListTasksUseCase } from "../../../../application/task/use-cases/list-task";
import { listTaskSchema } from "../schemas/list-task.schema";

interface ListTaskControllerDependencies {
  listTasksUseCase: ListTasksUseCase;
}

export function listTaskController(
  dependencies: ListTaskControllerDependencies
): RequestHandler {
  return (req, res, next) => {
    try {
      const parsed = parseRequest(req);
      const result = dependencies.listTasksUseCase.execute({
        tenantId: parsed.headers.tenantId,
        workspaceId: parsed.params.workspaceId,
        state: parsed.query.state,
        priority: parsed.query.priority,
        assigneeId: parsed.query.assigneeId,
        cursor: parsed.query.cursor,
        limit: parsed.query.limit,
      });

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}

function getQueryValue(value: unknown): string | undefined {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value) && typeof value[0] === "string") {
    return value[0];
  }

  return undefined;
}

function parseRequest(req: Request) {
  const parseResult = listTaskSchema.safeParse({
    params: {
      workspaceId: req.params.workspaceId,
    },
    headers: {
      tenantId: req.header("x-tenant-id"),
    },
    query: {
      state: getQueryValue(req.query.state),
      priority: getQueryValue(req.query.priority),
      assigneeId: getQueryValue(req.query.assignee_id),
      cursor: getQueryValue(req.query.cursor),
      limit: getQueryValue(req.query.limit),
    },
  });

  if (!parseResult.success) {
    throw new ValidationError(
      parseResult.error.issues[0]?.message ?? "Invalid request"
    );
  }

  return parseResult.data;
}
