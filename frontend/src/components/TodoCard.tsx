import type { Todo, Status } from '../types/types';

interface Props {
    todo: Todo;
    onStatusChange: (id: string, status: Status) => void;
    onDelete: (id: string) => void;
}

const PRIORITY_CLASS: Record<string, string> = {
    low: 'p-low', medium: 'p-medium', high: 'p-high', critical: 'p-critical'
};
const PRIORITY_ICON: Record<string, string> = {
    low: '▽', medium: '◇', high: '▲', critical: '⚠'
};
const STATUS_NEXT: Record<Status, Status> = {
    'pending': 'in-progress',
    'in-progress': 'done',
    'done': 'pending',
};
const STATUS_LABEL: Record<Status, string> = {
    'pending': 'STANDBY',
    'in-progress': 'ACTIVE',
    'done': 'COMPLETE',
};

export function TodoCard({ todo, onStatusChange, onDelete }: Props) {
    const dueDate = todo.dueDate ? new Date(todo.dueDate) : null;
    const isOverdue = dueDate && dueDate < new Date() && todo.status !== 'done';

    return (
        <div className={`todo-card status-${todo.status} ${PRIORITY_CLASS[todo.priority]}`}>
            <div className="card-header">
                <span className={`priority-badge ${PRIORITY_CLASS[todo.priority]}`}>
                    {PRIORITY_ICON[todo.priority]} {todo.priority.toUpperCase()}
                </span>
                <button
                    className="delete-btn"
                    onClick={() => onDelete(todo.id)}
                    title="Terminate task"
                >✕</button>
            </div>

            <h3 className={`card-title ${todo.status === 'done' ? 'done-title' : ''}`}>
                {todo.title}
            </h3>

            {todo.description && (
                <p className="card-description">{todo.description}</p>
            )}

            {todo.tags.length > 0 && (
                <div className="tags">
                    {todo.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
                </div>
            )}

            <div className="card-footer">
                {dueDate && (
                    <span className={`due-date ${isOverdue ? 'overdue' : ''}`}>
                        {isOverdue ? '⚠ OVERDUE' : '◷'} {dueDate.toLocaleDateString()}
                    </span>
                )}
                <button
                    className={`status-btn s-${todo.status}`}
                    onClick={() => onStatusChange(todo.id, STATUS_NEXT[todo.status])}
                >
                    {STATUS_LABEL[todo.status]} →
                </button>
            </div>

            <div className="card-id">ID:{todo.id.slice(0, 8).toUpperCase()}</div>
        </div>
    );
}