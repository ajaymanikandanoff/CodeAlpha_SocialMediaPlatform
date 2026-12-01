import { Router } from 'express';
import { param } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as notifications from '../controllers/notificationController.js';
import { asyncHandler } from '../utils/ApiError.js';

const router = Router();
router.use(protect);

router.get('/', asyncHandler(notifications.getNotifications));
router.get('/unread-count', asyncHandler(notifications.getUnreadCount));
router.put('/read-all', asyncHandler(notifications.markAllRead));
router.put('/:id/read', [param('id').isMongoId()], validate, asyncHandler(notifications.markRead));
router.delete('/:id', [param('id').isMongoId()], validate, asyncHandler(notifications.deleteNotification));

export default router;
