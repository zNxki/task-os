import express from "express";
import cors from 'cors';
import router from "./routes/routes";

const app = express();
const PORT = 3000;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use((req, _res, next) => {
    const ts = new Date().toISOString();
    console.log(`[${ts}] ${req.method} ${req.path}`);
    next();
});

app.use('/api/todos', router);

app.get('/health', (_req, res) => {
    res.json({ status: 'online', timestamp: new Date().toISOString() });
});

app.use((_req, res) => {
    res.status(404).json({ success: false, error: "Route not found." });
});

app.listen(PORT, () => {
    console.log(`\n⚡ TASK-OS Backend running on http://localhost:${PORT}`);
    console.log(`   API: http://localhost:${PORT}/api/todos\n`);
});

export default app;

