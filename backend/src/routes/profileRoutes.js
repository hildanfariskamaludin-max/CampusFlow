import express from 'express';

import { get, update, updatePassword } from '../controllers/profileController.js';
import authMiddleware from '../middleware/authMiddleware.js';


const router = express.Router();

router.use(authMiddleware);

router.route('/').get(get).patch(update);
router.patch('/password', updatePassword);

export default router;
