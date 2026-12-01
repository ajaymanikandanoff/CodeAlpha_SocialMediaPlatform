import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as auth from '../controllers/authController.js';
import { asyncHandler } from '../utils/ApiError.js';

const router = Router();

router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail().withMessage('Enter a valid email address'),
    body('username')
      .matches(/^[a-zA-Z0-9._]{3,30}$/)
      .withMessage('Username must be 3–30 characters using letters, numbers, dots or underscores'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('fullName').trim().notEmpty().withMessage('Full name is required').isLength({ max: 60 }),
  ],
  validate,
  asyncHandler(auth.register)
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Enter a valid email address'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  asyncHandler(auth.login)
);

router.post('/logout', auth.logout);
router.get('/me', protect, auth.me);

export default router;
