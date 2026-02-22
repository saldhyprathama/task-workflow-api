import { Router } from "express";
import { GetEventUseCase } from "../../../application/event/use-cases/get-event";
import { getEventController } from "./controllers/get-event.controller";

interface GetEventRoutesDependencies {
  getEventUseCase: GetEventUseCase;
}

export function createEventRoutes(
  dependencies: GetEventRoutesDependencies
): Router {
  const router = Router();

  router.get(
    "/v1/events",
    getEventController({
      getEventUseCase: dependencies.getEventUseCase,
    })
  );

  return router;
}
