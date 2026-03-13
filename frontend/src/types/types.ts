export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type Status = 'pending' | 'in-progress' | 'done';

export interface Todo {
    id: string;
    title: string;
    description?: string;
    status: Status;
    priority: Priority;
    createdAt: string;
    updatedAt: string;
    dueDate?: string;
    tags: string[];
}

export interface Stats {
    total: number;
    pending: number;
    inProgress: number;
    done: number;
    critical: number;
}

export interface CreateTodoDto {
    title: string;
    description?: string;
    priority?: Priority;
    dueDate?: string;
    tags?: string[];
}

export interface UpdateTodoDto {
    title?: string;
    description?: string;
    status?: Status;
    priority?: Priority;
    dueDate?: string;
    tags?: string[];
}