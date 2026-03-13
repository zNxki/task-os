<div align="center">

```
████████╗ █████╗ ███████╗██╗  ██╗      ██████╗ ███████╗
╚══██╔══╝██╔══██╗██╔════╝██║ ██╔╝     ██╔═══██╗██╔════╝
   ██║   ███████║███████╗█████╔╝      ██║   ██║███████╗
   ██║   ██╔══██║╚════██║██╔═██╗      ██║   ██║╚════██║
   ██║   ██║  ██║███████║██║  ██╗     ╚██████╔╝███████║
   ╚═╝   ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝     ╚═════╝ ╚══════╝
```

**// MISSION CONTROL — Full-Stack Task Manager**

![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.18-000000?style=flat-square&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-00d4ff?style=flat-square)

</div>

---

A cyberpunk-themed full-stack task manager built with a clean separation between backend and frontend. TypeScript end-to-end, SQLite persistence, and a dark futuristic UI inspired by mission control interfaces.

## ✦ Features

- **Priority levels** — Low / Medium / High / Critical with animated visual indicators
- **Status tracking** — cycle tasks through Standby → Active → Complete
- **Tags** — attach multiple labels to any task for quick filtering
- **Due dates** — overdue detection with visual warnings
- **Live stats bar** — total, pending, active, done and mission progress bar
- **Real-time clock** — system status header with live timestamp
- **Persistent storage** — SQLite database with WAL mode; data survives restarts
- **Seed data** — four sample tasks auto-inserted on first run
- **Cyberpunk UI** — scanline overlay, noise texture, clip-path geometry, Orbitron/Rajdhani fonts

## ✦ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, TSX, Vite 5, CSS custom properties |
| **Backend** | Node.js 20, Express 4, TypeScript 5 |
| **Database** | SQLite via `better-sqlite3` (WAL mode, FK enforcement) |
| **Fonts** | Orbitron · Rajdhani · Share Tech Mono (Google Fonts) |
| **Build** | Vite (frontend) · tsc + ts-node-dev (backend) |

## ✦ Project Structure

```
task-os/
├── backend/
│   ├── src/
│   │   ├── index.ts        # Express app — port 3000
│   │   ├── routes/routes.ts       # REST API route handlers
│   │   ├── storage/storage.ts        # SQLite layer (prepared statements + transactions)
│   │   └── types/types.ts        # Shared TypeScript interfaces
│   ├── data/               # Auto-created — tasks.db lives here
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── public/
    │   └── favicon.ico     # Cyberpunk "T" icon (multi-resolution)
    ├── src/
    │   ├── App.tsx          # Root component, state, data fetching
    │   ├── main.tsx         # React entry point
    │   ├── index.css        # Global dark theme + all component styles
    │   ├── types/types.ts         # Shared types (mirrored from backend)
    │   ├── api/
    │   │   └── client.ts    # Typed fetch wrapper for all API calls
    │   └── components/
    │       ├── StatsBar.tsx  # Mission progress + counters
    │       ├── TodoCard.tsx  # Individual task card
    │       └── TodoForm.tsx  # New task modal
    ├── index.html
    ├── vite.config.ts       # Dev proxy: /api → localhost:3000
    ├── package.json
    └── tsconfig.json
```

## ✦ Quick Start

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9

### 1 — Clone

```bash
git clone https://github.com/zNxki/task-os.git
cd task-os
```

### 2 — Backend

```bash
cd backend
npm install
npm run dev
```

The server starts on **http://localhost:3000**.  
On first run, `backend/data/tasks.db` is created and seeded automatically.

```
⚡ TASK-OS Backend running on http://localhost:3000
🗄️  SQLite DB → .../backend/data/tasks.db
   ↳ Seeded with sample data
```

### 3 — Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

> The Vite dev server proxies all `/api/*` requests to the backend — no CORS configuration needed during development.

## ✦ API Reference

Base URL: `http://localhost:3000`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/todos` | List all tasks (newest first) |
| `GET` | `/api/todos/stats` | Aggregate counters |
| `GET` | `/api/todos/:id` | Single task by ID |
| `POST` | `/api/todos` | Create a new task |
| `PATCH` | `/api/todos/:id` | Partial update (status, priority, tags…) |
| `DELETE` | `/api/todos/:id` | Delete a task |
| `GET` | `/health` | Health check |

### Create task — request body

```jsonc
{
  "title": "Hack the mainframe",          // required
  "description": "Full perimeter scan",   // optional
  "priority": "critical",                 // low | medium | high | critical
  "dueDate": "2025-12-31",               // optional ISO date
  "tags": ["network", "stealth"]          // optional array
}
```

### Responses

All endpoints return a consistent envelope:

```jsonc
{ "success": true, "data": { ... } }          // 200 / 201
{ "success": false, "error": "Not found" }    // 4xx
```

### Example — curl

```bash
# Create
curl -s -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Calibrate targeting system","priority":"high","tags":["hardware"]}'

# Update status
curl -s -X PATCH http://localhost:3000/api/todos/<id> \
  -H "Content-Type: application/json" \
  -d '{"status":"in-progress"}'

# Stats
curl -s http://localhost:3000/api/todos/stats | jq .
```

## ✦ Data Model

```typescript
type Priority = 'low' | 'medium' | 'high' | 'critical';
type Status   = 'pending' | 'in-progress' | 'done';

interface Todo {
  id:           string;    // UUID v4
  title:        string;
  description?: string;
  status:       Status;
  priority:     Priority;
  createdAt:    string;    // ISO 8601
  updatedAt:    string;    // ISO 8601
  dueDate?:     string;    // ISO 8601 date
  tags:         string[];
}
```

### SQLite schema

```sql
CREATE TABLE todos (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT,
  status      TEXT NOT NULL DEFAULT 'pending',
  priority    TEXT NOT NULL DEFAULT 'medium',
  due_date    TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE tags (
  todo_id TEXT NOT NULL REFERENCES todos(id) ON DELETE CASCADE,
  tag     TEXT NOT NULL,
  PRIMARY KEY (todo_id, tag)
);
```

## ✦ Available Scripts

### Backend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with `ts-node-dev` (hot reload) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled output |

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build locally |

## ✦ Production Build

```bash
# Backend
cd backend && npm run build
node dist/index.js

# Frontend
cd frontend && npm run build
# Serve the dist/ folder with any static host (nginx, Caddy, etc.)
# Point /api requests to the backend process
```

## ✦ Roadmap

- [ ] Replace in-process SQLite with a networked DB (PostgreSQL / Turso)
- [ ] JWT authentication
- [ ] Kanban board view with drag-and-drop
- [ ] Due-date notifications (web push)
- [ ] Docker Compose for one-command deployment
- [ ] Dark / light theme toggle
- [ ] Unit tests (Vitest + Supertest)

## ✦ License

MIT — see [LICENSE](LICENSE) for details.

---