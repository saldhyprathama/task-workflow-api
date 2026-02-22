"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const db_1 = require("./infrastructure/db");
const create_task_1 = require("./application/task/use-cases/create-task");
const request_hasher_1 = require("./application/idempotency/servides/request-hasher");
const idempotency_repository_1 = require("./infrastructure/repositories/idempotency-repository");
const task_repository_1 = require("./infrastructure/repositories/task-repository");
const transaction_manager_1 = require("./infrastructure/repositories/transaction-manager");
const id_generator_1 = require("./shared/id-generator");
const clock_1 = require("./shared/clock");
const routes_1 = require("./interface/http/task/routes");
const error_handler_1 = require("./interface/http/error-handler");
function createApp(db) {
    (0, db_1.initializeDatabase)(db);
    const app = (0, express_1.default)();
    app.use(express_1.default.json());
    const taskRepository = new task_repository_1.TaskRepository(db);
    const idempotencyRepository = new idempotency_repository_1.IdempotencyRepository(db);
    const transactionManager = new transaction_manager_1.TransactionManager(db);
    const requestHasher = new request_hasher_1.Sha256RequestHasher();
    const idGenerator = new id_generator_1.UuidGenerator();
    const clock = new clock_1.SystemClock();
    const createTaskUseCase = new create_task_1.CreateTaskUseCase({
        taskRepository,
        idempotencyRepository,
        transactionManager,
        requestHasher,
        idGenerator,
        clock,
    });
    app.get("/health", (req, res) => {
        res.status(200).json({ status: "ok" });
    });
    app.use((0, routes_1.createTaskRoutes)({
        createTaskUseCase,
    }));
    app.use(error_handler_1.errorHandler);
    return app;
}
