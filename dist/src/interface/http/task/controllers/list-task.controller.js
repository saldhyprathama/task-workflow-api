"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listTaskController = listTaskController;
const app_error_1 = require("../../../../shared/app-error");
const list_task_schema_1 = require("../schemas/list-task.schema");
function listTaskController(dependencies) {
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
        }
        catch (error) {
            next(error);
        }
    };
}
function getQueryValue(value) {
    if (typeof value === "string") {
        return value;
    }
    if (Array.isArray(value) && typeof value[0] === "string") {
        return value[0];
    }
    return undefined;
}
function parseRequest(req) {
    const parseResult = list_task_schema_1.listTaskSchema.safeParse({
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
        throw new app_error_1.ValidationError(parseResult.error.issues[0]?.message ?? "Invalid request");
    }
    return parseResult.data;
}
