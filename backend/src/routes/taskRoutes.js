import express from 'express';

import {
  attachment,
  create,
  detail,
  finish,
  list,
  remove,
  update,
  uploadAttachment,
} from '../controllers/taskController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import uploadTaskAttachment from '../middleware/uploadMiddleware.js';


const router = express.Router();

router.use(authMiddleware);

router.route('/').get(list).post(create);
router.route('/:id/finish').patch(finish);
router
  .route('/:id/attachment')
  .post(uploadTaskAttachment, uploadAttachment)
  .get(attachment);
router.route('/:id').get(detail).patch(update).delete(remove);

export default router;
