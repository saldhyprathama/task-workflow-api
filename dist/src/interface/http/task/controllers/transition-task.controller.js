"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.transitionTaskController = transitionTaskController;
const transition_task_schema_1 = require("../schemas/transition-task.schema");
const app_error_1 = require("../../../../shared/app-error");
function transitionTaskController(dependencies) {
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
        }
        catch (error) {
            console.log("error", error);
            next(error);
        }
    };
}
function parseRequest(req) {
    const parseResult = transition_task_schema_1.transitionTaskSchema.safeParse({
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
        throw new app_error_1.ValidationError(parseResult.error.issues[0]?.message ?? "Invalid request");
    }
    return parseResult.data;
}
