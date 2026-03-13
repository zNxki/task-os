import { Router, Request, Response } from "express";
import * as store from '../storage/storage';
import { ApiResponse, CreateTodoDto, Todo, UpdateTodoDto } from "../types/types";

const router = Router();

router.get('/', (_req: Request, res: Response) => {
    const todos = store.getAllTodos();

    const response: ApiResponse<Todo[]> = { success: true, data: todos };
    res.json(response);
});

router.get('/stats', (_req: Request, res: Response) => {
    res.json({ success: true, data: store.getStats() });
});

router.get('/:id', (req: Request, res: Response) => {
    const todo = store.getTodoById(String(req.params.id));

    if (!todo) {
        res.status(404).json({ success: false, error: "Todo not found!" });
        return;
    }

    res.json({ success: true, data: todo });
});

router.post('/', (req: Request, res: Response) => {
    const dto = req.body as CreateTodoDto;

    if (!dto.title?.trim()) {
        res.status(400).json({ success: false, error: "Title is required." });
        return;
    }

    const todo = store.createTodo(dto);
    res.status(201).json({ success: true, data: todo, message: "Todo created." });
});

router.patch('/:id', (req: Request, res: Response) => {
    const dto = req.body as UpdateTodoDto;
    const todo = store.updateTodo(String(req.params.id), dto);

    if (!todo) {
        res.status(401).json({ success: false, error: "Todo not found." });
        return;
    }

    res.json({ success: true, data: todo, message: "Todo updated." });
});

router.delete('/:id', (req: Request, res: Response) => {
    const deleted = store.deleteTodo(String(req.params.id));

    if (!deleted) {
        res.status(401).json({ success: false, error: "Todo not found." });
        return;
    }

    res.json({ success: true, message: "Todo deleted." });
});

export default router;

