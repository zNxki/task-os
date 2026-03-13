import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';
import { Todo, CreateTodoDto, UpdateTodoDto } from '../types/types';

const DB_PATH = path.resolve(__dirname, '../../data/tasks.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS todos (
    id          TEXT PRIMARY KEY,
    title       TEXT NOT NULL,
    description TEXT,
    status      TEXT NOT NULL DEFAULT 'pending',
    priority    TEXT NOT NULL DEFAULT 'medium',
    due_date    TEXT,
    created_at  TEXT NOT NULL,
    updated_at  TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tags (
    todo_id TEXT NOT NULL REFERENCES todos(id) ON DELETE CASCADE,
    tag     TEXT NOT NULL,
    PRIMARY KEY (todo_id, tag)
  );

  CREATE INDEX IF NOT EXISTS idx_todos_status   ON todos(status);
  CREATE INDEX IF NOT EXISTS idx_todos_priority ON todos(priority);
  CREATE INDEX IF NOT EXISTS idx_todos_created  ON todos(created_at DESC);
`);

interface TodoRow {
    id: string;
    title: string;
    description: string | null;
    status: string;
    priority: string;
    due_date: string | null;
    created_at: string;
    updated_at: string;
}

function rowToTodo(row: TodoRow, tags: string[]): Todo {
    return {
        id: row.id,
        title: row.title,
        description: row.description ?? undefined,
        status: row.status as Todo['status'],
        priority: row.priority as Todo['priority'],
        dueDate: row.due_date ?? undefined,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        tags,
    };
}

function getTagsForTodo(id: string): string[] {
    const rows = db
        .prepare('SELECT tag FROM tags WHERE todo_id = ? ORDER BY tag')
        .all(id) as { tag: string }[];
    return rows.map(r => r.tag);
}

const insertTag = db.prepare('INSERT OR IGNORE INTO tags (todo_id, tag) VALUES (?, ?)');
const deleteTags = db.prepare('DELETE FROM tags WHERE todo_id = ?');

const stmtGetAll = db.prepare('SELECT * FROM todos ORDER BY created_at DESC');
const stmtGetById = db.prepare('SELECT * FROM todos WHERE id = ?');

const stmtInsert = db.prepare(`
  INSERT INTO todos (id, title, description, status, priority, due_date, created_at, updated_at)
  VALUES (@id, @title, @description, @status, @priority, @due_date, @created_at, @updated_at)
`);

const stmtUpdate = db.prepare(`
  UPDATE todos SET
    title       = @title,
    description = @description,
    status      = @status,
    priority    = @priority,
    due_date    = @due_date,
    updated_at  = @updated_at
  WHERE id = @id
`);

const stmtDelete = db.prepare('DELETE FROM todos WHERE id = ?');

const stmtStats = db.prepare(`
  SELECT
    COUNT(*)                                                   AS total,
    SUM(CASE WHEN status   = 'pending'     THEN 1 ELSE 0 END) AS pending,
    SUM(CASE WHEN status   = 'in-progress' THEN 1 ELSE 0 END) AS in_progress,
    SUM(CASE WHEN status   = 'done'        THEN 1 ELSE 0 END) AS done,
    SUM(CASE WHEN priority = 'critical'    THEN 1 ELSE 0 END) AS critical
  FROM todos
`);

export const getAllTodos = (): Todo[] => {
    const rows = stmtGetAll.all() as TodoRow[];
    return rows.map(row => rowToTodo(row, getTagsForTodo(row.id)));
};

export const getTodoById = (id: string): Todo | undefined => {
    const row = stmtGetById.get(id) as TodoRow | undefined;
    if (!row) return undefined;
    return rowToTodo(row, getTagsForTodo(id));
};

export const createTodo = (dto: CreateTodoDto): Todo => {
    const now = new Date().toISOString();
    const id = uuidv4();

    db.transaction(() => {
        stmtInsert.run({
            id,
            title: dto.title,
            description: dto.description ?? null,
            status: 'pending',
            priority: dto.priority ?? 'medium',
            due_date: dto.dueDate ?? null,
            created_at: now,
            updated_at: now,
        });
        for (const tag of dto.tags ?? []) {
            insertTag.run(id, tag.trim());
        }
    })();

    return getTodoById(id)!;
};

export const updateTodo = (id: string, dto: UpdateTodoDto): Todo | null => {
    const existing = getTodoById(id);
    if (!existing) return null;

    db.transaction(() => {
        stmtUpdate.run({
            id,
            title: dto.title ?? existing.title,
            description: dto.description ?? existing.description ?? null,
            status: dto.status ?? existing.status,
            priority: dto.priority ?? existing.priority,
            due_date: dto.dueDate ?? existing.dueDate ?? null,
            updated_at: new Date().toISOString(),
        });
        if (dto.tags !== undefined) {
            deleteTags.run(id);
            for (const tag of dto.tags) {
                insertTag.run(id, tag.trim());
            }
        }
    })();

    return getTodoById(id)!;
};

export const deleteTodo = (id: string): boolean => {
    return stmtDelete.run(id).changes > 0;
};

export const getStats = () => {
    const row = stmtStats.get() as {
        total: number;
        pending: number;
        in_progress: number;
        done: number;
        critical: number;
    };
    return {
        total: row.total,
        pending: row.pending,
        inProgress: row.in_progress,
        done: row.done,
        critical: row.critical,
    };
};

const count = (db.prepare('SELECT COUNT(*) AS c FROM todos').get() as { c: number }).c;
if (count === 0) {
    const samples: CreateTodoDto[] = [];
    samples.forEach(s => createTodo(s));
    console.log('  ↳ Seeded with sample data');
}

console.log(`🗄️  SQLite DB → ${DB_PATH}`);

export { db };