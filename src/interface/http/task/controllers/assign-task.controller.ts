import { Request, RequestHandler } from "express";
import { AssignTaskUseCase } from "../../../../application/task/use-cases/assign-task";
import { assignTaskSchema } from "../schemas/assign-task.schema";
import { ValidationError } from "../../../../shared/app-error";

interface AssignTaskControllerDependencies {
  assignTaskUseCase: AssignTaskUseCase;
}

export function assignTaskController(
  dependencies: AssignTaskControllerDependencies
): RequestHandler {
  return (req, res, next) => {
    try {
      const parsed = parseRequest(req);
      const result = dependencies.assignTaskUseCase.execute({
        tenantId: parsed.headers.tenantId,
        workspaceId: parsed.params.workspaceId,
        taskId: parsed.params.taskId,
        role: parsed.headers.role,
        assigneeId: parsed.body.assignee_id,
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
  const parseResult = assignTaskSchema.safeParse({
    params: {
      workspaceId: req.params.workspaceId,
      taskId: req.params.taskId,
    },
    headers: {
      tenantId: req.header("x-tenant-id"),
      role: req.header("x-role"),
      ifMatchVersion: req.header("if-match-version"),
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
