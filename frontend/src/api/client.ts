import type { CreateTodoDto, Stats, Todo, UpdateTodoDto } from "../types/types";

const BASE = 'http://localhost:3000/api/todos';

async function req<T>(url: string, options?: RequestInit): Promise<T> {
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error ?? 'API Error');
    return json.data as T;
}

export const api = {
    getTodos: () => req<Todo[]>(BASE),
    getStats: () => req<Stats>(`${BASE}/stats`),
    createTodo: (dto: CreateTodoDto) =>
        req<Todo>(BASE, { method: 'POST', body: JSON.stringify(dto) }),
    updateTodo: (id: string, dto: UpdateTodoDto) =>
        req<Todo>(`${BASE}/${id}`, { method: 'PATCH', body: JSON.stringify(dto) }),
    deleteTodo: (id: string) =>
        req<void>(`${BASE}/${id}`, { method: 'DELETE' }),
};