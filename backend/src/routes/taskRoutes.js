import express from 'express';

import {
  create,
  detail,
  finish,
  list,
  remove,
  update,
} from '../controllers/taskController.js';
import authMiddleware from '../middleware/authMiddleware.js';

/**
 * Task routes. Every route requires a valid Bearer token and only exposes
 * tasks owned by the authenticated user.
 */
const router = express.Router();

router.use(authMiddleware);

router.route('/').get(list).post(create);
router.patch('/:id/finish', finish);
router.route('/:id').get(detail).patch(update).delete(remove);

export default router;
