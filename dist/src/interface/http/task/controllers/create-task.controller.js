"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTaskController = createTaskController;
const app_error_1 = require("../../../../shared/app-error");
const create_task_schema_1 = require("../schemas/create-task.schema");
function createTaskController(dependencies) {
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
        }
        catch (error) {
            console.log("error", error);
            next(error);
        }
    };
}
function parseRequest(req) {
    const parseResult = create_task_schema_1.createTaskSchema.safeParse({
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
        throw new app_error_1.ValidationError(parseResult.error.issues[0]?.message ?? "Invalid request");
    }
    return parseResult.data;
}
