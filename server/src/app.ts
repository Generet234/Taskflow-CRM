import express from 'express';
import cookieParser from 'cookie-parser';
import {errorHandler} from "./middlewares/error.middleware";
import authRoutes from "./routes/auth.routes";
import taskRoutes from "./routes/task.routes";
const app = express();

app.use(express.json());

app.use(cookieParser());

app.use('/api/auth', authRoutes)

app.use('/api/tasks', taskRoutes)

app.use(errorHandler)

export default app;
