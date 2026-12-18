import cors from 'cors';
import express from 'express';

import { getPool } from './config/database.js';
import environment from './config/environment.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

/**
 * Express application configuration.
 * Auth and task routes are implemented; profile routes are added in a later stage.
 */
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const apiRouter = express.Router();

apiRouter.get('/health', async (req, res) => {
  await getPool().query('SELECT 1');

  res.status(200).json({
    success: true,
    message: 'CampusFlow API is running',
    data: { database: 'connected' },
  });
});

apiRouter.use('/auth', authRoutes);
apiRouter.use('/tasks', taskRoutes);
apiRouter.use('/profile', profileRoutes);

app.use(environment.apiPrefix, apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
