import { useState } from 'react';
import type { CreateTodoDto, Priority } from '../types/types';

interface Props {
    onSubmit: (dto: CreateTodoDto) => Promise<void>;
    onClose: () => void;
}

export function TodoForm({ onSubmit, onClose }: Props) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState<Priority>('medium');
    const [dueDate, setDueDate] = useState('');
    const [tags, setTags] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) { setError('TITLE REQUIRED'); return; }
        setLoading(true);
        setError('');
        try {
            await onSubmit({
                title: title.trim(),
                description: description.trim() || undefined,
                priority,
                dueDate: dueDate || undefined,
                tags: tags.split(',').map(t => t.trim()).filter(Boolean),
            });
            onClose();
        } catch (e) {
            setError(e instanceof Error ? e.message : 'UNKNOWN ERROR');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <span className="modal-title">// NEW TASK</span>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>
                <form onSubmit={handleSubmit} className="todo-form">
                    {error && <div className="form-error">{error}</div>}
                    <div className="field">
                        <label>TASK IDENTIFIER</label>
                        <input
                            type="text"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="Enter mission name..."
                            autoFocus
                        />
                    </div>
                    <div className="field">
                        <label>DESCRIPTION</label>
                        <textarea
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            placeholder="Mission briefing..."
                            rows={3}
                        />
                    </div>
                    <div className="field-row">
                        <div className="field">
                            <label>PRIORITY LEVEL</label>
                            <select value={priority} onChange={e => setPriority(e.target.value as Priority)}>
                                <option value="low">● LOW</option>
                                <option value="medium">● MEDIUM</option>
                                <option value="high">● HIGH</option>
                                <option value="critical">⚠ CRITICAL</option>
                            </select>
                        </div>
                        <div className="field">
                            <label>DEADLINE</label>
                            <input
                                type="date"
                                value={dueDate}
                                onChange={e => setDueDate(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="field">
                        <label>TAGS (comma separated)</label>
                        <input
                            type="text"
                            value={tags}
                            onChange={e => setTags(e.target.value)}
                            placeholder="system, network, ui..."
                        />
                    </div>
                    <div className="form-actions">
                        <button type="button" className="btn-cancel" onClick={onClose}>ABORT</button>
                        <button type="submit" className="btn-submit" disabled={loading}>
                            {loading ? 'DEPLOYING...' : 'DEPLOY TASK'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}