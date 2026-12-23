import express from 'express';
import cookieParser from 'cookie-parser';
import {errorHandler} from "./middlewares/error.middleware";
import authRoutes from "./routes/auth.routes";
import taskRoutes from "./routes/task.routes";
import projectRoutes from "./routes/project.routes";
const app = express();

app.use(express.json());

app.use(cookieParser());

app.use('/api/auth', authRoutes)

app.use('/api/tasks', taskRoutes)

app.use('/api/projects', projectRoutes)

app.use(errorHandler)

export default app;
