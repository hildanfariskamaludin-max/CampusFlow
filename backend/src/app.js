import cors from 'cors';
import express from 'express';

import environment from './config/environment.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

/**
 * Express application configuration.
 * Route modules are still empty, so no API endpoints are exposed yet.
 */
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const apiRouter = express.Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/tasks', taskRoutes);
apiRouter.use('/profile', profileRoutes);

app.use(environment.apiPrefix, apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
