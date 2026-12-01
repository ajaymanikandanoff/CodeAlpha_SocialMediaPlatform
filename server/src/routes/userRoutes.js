import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { protect, optionalAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadAvatar, uploadCover } from '../middleware/upload.js';
import * as users from '../controllers/userController.js';
import { asyncHandler } from '../utils/ApiError.js';

const router = Router();

router.use(protect);

router.get('/me', users.getMe);
router.put(
  '/me',
  [
    body('fullName').optional().trim().notEmpty().isLength({ max: 60 }),
    body('bio').optional().isLength({ max: 280 }),
    body('location').optional().isLength({ max: 80 }),
    body('website').optional().isLength({ max: 120 }),
    body('username').optional().matches(/^[a-zA-Z0-9._]{3,30}$/),
    body('isPrivate').optional().isBoolean(),
  ],
  validate,
  asyncHandler(users.updateMe)
);
router.put('/me/username', [
  body('username').matches(/^[a-zA-Z0-9._]{3,30}$/),
], validate, asyncHandler(users.changeUsername));
router.put('/me/password', [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 8 }),
], validate, asyncHandler(users.changePassword));
router.put('/me/privacy', [
  body('isPrivate').isBoolean(),
], validate, asyncHandler(users.setPrivacy));
router.post('/me/avatar', uploadAvatar, asyncHandler(users.updateAvatar));
router.post('/me/cover', uploadCover, asyncHandler(users.updateCover));
router.delete('/me', asyncHandler(users.deleteMe));

router.get('/search', [query('q').optional().isLength({ max: 80 })], validate, asyncHandler(users.searchUsers));
router.get('/suggestions', asyncHandler(users.suggestions));

router.get('/:username/followers', [
  param('username').matches(/^[a-zA-Z0-9._]{3,30}$/),
], validate, asyncHandler(users.getFollowers));
router.get('/:username/following', [
  param('username').matches(/^[a-zA-Z0-9._]{3,30}$/),
], validate, asyncHandler(users.getFollowing));
router.get('/:username', optionalAuth, [
  param('username').matches(/^[a-zA-Z0-9._]{3,30}$/),
], validate, asyncHandler(users.getProfile));
router.post('/:id/follow', asyncHandler(users.toggleFollow));

export default router;
