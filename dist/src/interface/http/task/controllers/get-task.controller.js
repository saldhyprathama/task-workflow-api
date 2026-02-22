"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTaskController = getTaskController;
const app_error_1 = require("../../../../shared/app-error");
const get_task_schema_1 = require("../schemas/get-task.schema");
function getTaskController(dependencies) {
    return (req, res, next) => {
        try {
            const parsed = parseRequest(req);
            const result = dependencies.getTaskUseCase.execute({
                taskId: parsed.params.taskId,
            });
            res.status(200).json(result);
        }
        catch (error) {
            next(error);
        }
    };
}
function parseRequest(req) {
    const parseResult = get_task_schema_1.getTaskSchema.safeParse({
        params: {
            taskId: req.params.taskId,
        },
    });
    if (!parseResult.success) {
        throw new app_error_1.ValidationError(parseResult.error.issues[0]?.message ?? "Invalid request");
    }
    return parseResult.data;
}
