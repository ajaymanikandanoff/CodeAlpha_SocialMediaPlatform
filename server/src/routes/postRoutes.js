import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { protect, optionalAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadImages } from '../middleware/upload.js';
import * as posts from '../controllers/postController.js';
import * as comments from '../controllers/commentController.js';
import { asyncHandler } from '../utils/ApiError.js';

const router = Router();

// Public discovery endpoints work with or without a session.
router.get('/explore', optionalAuth, [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
], validate, asyncHandler(posts.getExplore));
router.get('/trending', optionalAuth, asyncHandler(posts.getTrending));
router.get('/hashtags', optionalAuth, asyncHandler(posts.getHashtags));
router.get('/search', optionalAuth, [
  query('q').optional().isLength({ max: 100 }),
], validate, asyncHandler(posts.searchPosts));
router.get('/hashtag/:tag', optionalAuth, asyncHandler(posts.getHashtagPosts));
router.get('/user/:username', optionalAuth, asyncHandler(posts.getUserPosts));
router.get('/:id', optionalAuth, asyncHandler(posts.getPost));

router.use(protect);

router.get('/', asyncHandler(posts.getFeed));
router.get('/saved/bookmarks', asyncHandler(posts.getBookmarks));
router.post('/', uploadImages, [
  body('caption').optional().isLength({ max: 2200 }),
], validate, asyncHandler(posts.createPost));

router.put('/:id', uploadImages, [
  param('id').isMongoId(),
  body('caption').optional().isLength({ max: 2200 }),
], validate, asyncHandler(posts.updatePost));
router.delete('/:id', [param('id').isMongoId()], validate, asyncHandler(posts.deletePost));
router.post('/:id/like', [param('id').isMongoId()], validate, asyncHandler(posts.toggleLike));
router.post('/:id/bookmark', [param('id').isMongoId()], validate, asyncHandler(posts.toggleBookmark));
router.post('/:id/report', [
  param('id').isMongoId(),
  body('reason').optional().isLength({ max: 200 }),
], validate, asyncHandler(posts.reportPost));

router.get('/:postId/comments', [
  param('postId').isMongoId(),
], validate, asyncHandler(comments.getComments));
router.post('/:postId/comments', [
  param('postId').isMongoId(),
  body('body').trim().notEmpty().withMessage('Comment cannot be empty').isLength({ max: 600 }),
], validate, asyncHandler(comments.addComment));
router.post('/comments/:commentId/reply', [
  param('commentId').isMongoId(),
  body('body').trim().notEmpty().withMessage('Reply cannot be empty').isLength({ max: 600 }),
  body('recipient').optional().isMongoId(),
], validate, asyncHandler(comments.replyToComment));
router.delete('/comments/:commentId', [
  param('commentId').isMongoId(),
], validate, asyncHandler(comments.deleteComment));
router.post('/comments/:commentId/like', [
  param('commentId').isMongoId(),
], validate, asyncHandler(comments.likeComment));

export default router;
