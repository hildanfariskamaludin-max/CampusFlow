import express from 'express';

import { get, update, updatePassword } from '../controllers/profileController.js';
import authMiddleware from '../middleware/authMiddleware.js';

/**
 * Profile routes. All routes require a valid Bearer token and operate on the
 * authenticated user's own account.
 */
const router = express.Router();

router.use(authMiddleware);

router.route('/').get(get).patch(update);
router.patch('/password', updatePassword);

export default router;
