import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import { ApiError } from '../utils/ApiError.js';
import { serializeUser } from '../utils/serialize.js';
import { success } from '../utils/response.js';
import { notify } from '../utils/notifications.js';

function serializeComment(comment, viewerId) {
  return {
    id: comment._id.toString(),
    body: comment.body,
    parent: comment.parent ? comment.parent.toString() : null,
    post: comment.post.toString(),
    likesCount: comment.likesCount || 0,
    author: serializeUser(comment.author, viewerId),
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
  };
}

export async function getComments(req, res) {
  const post = await Post.findById(req.params.postId);
  if (!post) throw new ApiError(404, 'Post not found');
  const comments = await Comment.find({ post: post._id })
    .sort({ createdAt: 1 })
    .populate('author', 'username fullName avatar bio followersCount');
  return success(res, { comments: comments.map((c) => serializeComment(c, req.user?._id)) });
}

export async function addComment(req, res) {
  const post = await Post.findById(req.params.postId);
  if (!post) throw new ApiError(404, 'Post not found');
  const comment = await Comment.create({
    post: post._id,
    author: req.user._id,
    body: req.body.body.trim(),
  });
  await Post.updateOne({ _id: post._id }, { $inc: { commentsCount: 1 } });
  await comment.populate('author', 'username fullName avatar bio followersCount');
  await notify({
    io: req.app.get('io'),
    onlineUsers: req.app.get('onlineUsers'),
    recipient: post.author,
    actor: req.user._id,
    type: 'comment',
    post: post._id,
    comment: comment._id,
  });
  return success(
    res,
    { comment: serializeComment(comment, req.user._id) },
    201,
    'Comment added'
  );
}

export async function replyToComment(req, res) {
  const parent = await Comment.findById(req.params.commentId);
  if (!parent) throw new ApiError(404, 'Comment not found');
  const reply = await Comment.create({
    post: parent.post,
    author: req.user._id,
    parent: parent._id,
    body: req.body.body.trim(),
  });
  await Post.updateOne({ _id: parent.post }, { $inc: { commentsCount: 1 } });
  await reply.populate('author', 'username fullName avatar bio followersCount');
  await notify({
    io: req.app.get('io'),
    onlineUsers: req.app.get('onlineUsers'),
    recipient: req.body.recipient || parent.author,
    actor: req.user._id,
    type: 'reply',
    post: parent.post,
    comment: reply._id,
  });
  return success(res, { comment: serializeComment(reply, req.user._id) }, 201, 'Reply added');
}

export async function deleteComment(req, res) {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) throw new ApiError(404, 'Comment not found');
  const post = await Post.findById(comment.post);
  const isOwner = comment.author.equals(req.user._id);
  const isPostOwner = post?.author.equals(req.user._id);
  if (!isOwner && !isPostOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You cannot delete this comment');
  }

  const deletedComments = [];
  let children = await Comment.find({ parent: comment._id }).select('_id');
  while (children.length) {
    const childIds = children.map((child) => child._id);
    deletedComments.push(...childIds);
    await Comment.deleteMany({ _id: { $in: childIds } });
    children = await Comment.find({ parent: { $in: childIds } }).select('_id');
  }

  await Comment.deleteMany({ _id: { $in: [comment._id, ...deletedComments] } });
  const totalRemoved = deletedComments.length + 1;
  await Post.updateOne({ _id: comment.post }, { $inc: { commentsCount: -totalRemoved } });
  return success(res, null, 200, 'Comment deleted');
}

export async function likeComment(req, res) {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) throw new ApiError(404, 'Comment not found');
  // Lightweight counter: one like per user per comment via an array of IDs.
  const liked = comment.likedBy?.some((id) => id.equals(req.user._id));
  if (liked) {
    comment.likedBy.pull(req.user._id);
    comment.likesCount = Math.max(comment.likesCount - 1, 0);
  } else {
    comment.likedBy.addToSet(req.user._id);
    comment.likesCount += 1;
  }
  await comment.save();
  return success(res, { liked: !liked, likesCount: comment.likesCount });
}
