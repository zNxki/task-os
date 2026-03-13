import type { Stats } from "../types/types";

interface Props {
    stats: Stats | null;
}

export function StatsBar({ stats }: Props) {
    if (!stats) return null;
    const completion = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;

    return (
        <div className="stats-bar">
            <div className="stat">
                <span className="stat-value">{stats.total}</span>
                <span className="stat-label">TOTAL</span>
            </div>

            <div className="stat">
                <span className="stat-value pending">{stats.pending}</span>
                <span className="stat-label">PENDING</span>
            </div>

            <div className="stat">
                <div className="stat-value progress">{stats.inProgress}</div>
                <div className="stat-label">ACTIVE</div>
            </div>

            <div className="stat">
                <span className="stat-value done">{stats.done}</span>
                <span className="stat-label">DONE</span>
            </div>

            <div className="stat">
                <span className="stat-value critical">{stats.critical}</span>
                <span className="stat-label">CRITICAL</span>
            </div>

            <div className="completion-bar">
                <div className="completion-label">MISSION PROGRESS</div>

                <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${completion}%` }} />
                </div>

                <div className="completion-pct">{completion}%</div>
            </div>
        </div>
    );
}

