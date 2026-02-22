import type { Request, RequestHandler } from "express";
import { GetEventUseCase } from "../../../../application/event/use-cases/get-event";
import { getEventSchema } from "../schemas/get-event.schema";
import { ValidationError } from "../../../../shared/app-error";

interface GetEventControllerDependencies {
  getEventUseCase: GetEventUseCase;
}

export function getEventController(
  dependencies: GetEventControllerDependencies
): RequestHandler {
  return (req, res, next) => {
    try {
      const parsed = parseRequest(req);
      const result = dependencies.getEventUseCase.execute({
        limit: parsed.query.limit ?? 50,
      });

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}

function parseRequest(req: Request) {
  const parseResult = getEventSchema.safeParse({
    query: {
      limit: req.query.limit,
    },
  });

  if (!parseResult.success) {
    console.log("parsedResult, error", parseResult.error);
    throw new ValidationError(
      parseResult.error.issues[0]?.message ?? "Invalid request"
    );
  }

  return parseResult.data;
}
