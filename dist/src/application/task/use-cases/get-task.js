"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetTaskUseCase = void 0;
class GetTaskUseCase {
    constructor(dependencies) {
        this.taskRepository = dependencies.taskRepository;
    }
    execute(request) {
        const task = this.taskRepository.findByIdWithTimeline(request);
        return task;
    }
}
exports.GetTaskUseCase = GetTaskUseCase;
