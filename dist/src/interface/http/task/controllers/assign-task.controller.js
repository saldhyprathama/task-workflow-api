"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assignTaskController = assignTaskController;
const assign_task_schema_1 = require("../schemas/assign-task.schema");
const app_error_1 = require("../../../../shared/app-error");
function assignTaskController(dependencies) {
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
        }
        catch (error) {
            console.log("error", error);
            next(error);
        }
    };
}
function parseRequest(req) {
    const parseResult = assign_task_schema_1.assignTaskSchema.safeParse({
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
        throw new app_error_1.ValidationError(parseResult.error.issues[0]?.message ?? "Invalid request");
    }
    return parseResult.data;
}
