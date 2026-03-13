import { useState, useEffect, useCallback } from 'react';
import type { Stats, Status, Todo } from "./types/types";
import { api } from './api/client';
import { StatsBar } from './components/StatsBar';
import { TodoCard } from './components/TodoCard';
import { TodoForm } from './components/TodoForm';

type Filter = 'all' | Status;

export default function App() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [filter, setFilter] = useState<Filter>('all');
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const t = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(t);
    }, []);

    const loadData = useCallback(async () => {
        try {
            const [todosData, statsData] = await Promise.all([api.getTodos(), api.getStats()]);

            setTodos(todosData);
            setStats(statsData);
            setError('');
        } catch {
            setError('CONNECTION FAILED - SERVER OFFLINE!');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadData(); }, [loadData]);

    const handleCreate = async (dto: Parameters<typeof api.createTodo>[0]) => {
        await api.createTodo(dto);
        await loadData();
    }

    const handleStatusChange = async (id: string, status: Status) => {
        await api.updateTodo(id, { status });
        await loadData();
    };

    const handleDelete = async (id: string) => {
        await api.deleteTodo(id);
        await loadData();
    };

    const filtered = filter === 'all' ? todos : todos.filter(t => t.status === filter);

    return (
        <div className="app">
            <div className='scanline ' />
            <div className='noise' />

            <header className="header">
                <div className="header-left">
                    <div className="logo">TASK<span className="logo-accent">OS</span></div>
                    <div className="logo-sub">// MISSION CONTROL v2.0</div>
                </div>
                <div className="header-right">
                    <div className="clock">
                        <span className="clock-time">{time.toLocaleTimeString('en', { hour12: false })}</span>
                        <span className="clock-date">{time.toLocaleDateString('en', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
                    </div>
                    <div className="status-indicator">
                        <span className="dot pulse" /> SYSTEM ONLINE
                    </div>
                </div>
            </header>

            <main className="main">
                <StatsBar stats={stats} />

                {error && <div className="error-banner">{error}</div>}

                <div className="toolbar">
                    <div className="filters">
                        {(['all', 'pending', 'in-progress', 'done'] as Filter[]).map(f => (
                            <button
                                key={f}
                                className={`filter-btn ${filter === f ? 'active' : ''}`}
                                onClick={() => setFilter(f)}
                            >
                                {f === 'all' ? 'ALL' : f === 'in-progress' ? 'ACTIVE' : f.toUpperCase()}
                            </button>
                        ))}
                    </div>
                    <button className="new-btn" onClick={() => setShowForm(true)}>
                        + NEW TASK
                    </button>
                </div>

                {loading ? (
                    <div className="loading">
                        <div className="spinner" />
                        <span>LOADING MISSION DATA...</span>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="empty">
                        <div className="empty-icon">◈</div>
                        <div>NO TASKS IN THIS SECTOR</div>
                        <button className="new-btn" onClick={() => setShowForm(true)}>INITIALIZE FIRST TASK</button>
                    </div>
                ) : (
                    <div className="grid">
                        {filtered.map(todo => (
                            <TodoCard
                                key={todo.id}
                                todo={todo}
                                onStatusChange={handleStatusChange}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                )}
            </main>

            {showForm && (
                <TodoForm onSubmit={handleCreate} onClose={() => setShowForm(false)} />
            )}
        </div>
    );
}

