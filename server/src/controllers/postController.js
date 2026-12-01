import mongoose from 'mongoose';
import Post from '../models/Post.js';
import User from '../models/User.js';
import Like from '../models/Like.js';
import Bookmark from '../models/Bookmark.js';
import Follower from '../models/Follower.js';
import Comment from '../models/Comment.js';
import Notification from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { serializePost } from '../utils/serialize.js';
import { paginate, success } from '../utils/response.js';
import { extractHashtags } from '../utils/serialize.js';
import { notify } from '../utils/notifications.js';

function postPopulate() {
  return [
    { path: 'author', select: 'username fullName avatar bio isPrivate followersCount postsCount' },
  ];
}

async function engagementSets(posts, userId) {
  if (!userId || !posts.length) return { likedIds: new Set(), bookmarkedIds: new Set() };
  const ids = posts.map((post) => post._id);
  const [likes, bookmarks] = await Promise.all([
    Like.find({ user: userId, post: { $in: ids } }).distinct('post'),
    Bookmark.find({ user: userId, post: { $in: ids } }).distinct('post'),
  ]);
  return {
    likedIds: new Set(likes.map(String)),
    bookmarkedIds: new Set(bookmarks.map(String)),
  };
}

function serializeMany(posts, viewerId, likedIds, bookmarkedIds) {
  return posts.map((post) => serializePost(post, { viewerId, likedIds, bookmarkedIds }));
}

async function canViewAuthor(authorId, viewerId) {
  if (!viewerId || authorId.toString() === viewerId.toString()) return true;
  const user = await User.findById(authorId).select('isPrivate');
  if (!user?.isPrivate) return true;
  return Boolean(await Follower.exists({ follower: viewerId, following: authorId }));
}

async function sendPostList(res, query, req, options = {}) {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 50);
  const total = await Post.countDocuments(query);
  const posts = await Post.find(query)
    .sort(options.sort || { createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate(postPopulate());
  const sets = await engagementSets(posts, req.user?._id);
  return success(res, {
    posts: serializeMany(posts, req.user?._id, sets.likedIds, sets.bookmarkedIds),
    pagination: paginate(page, limit, total),
  });
}

export async function createPost(req, res) {
  const caption = (req.body.caption || '').trim();
  const images = (req.files || []).map((file) => file.filename);
  if (!caption && !images.length) throw new ApiError(400, 'Add a caption or upload at least one image');

  const post = await Post.create({
    author: req.user._id,
    caption,
    images,
    hashtags: extractHashtags(caption),
  });
  await User.updateOne({ _id: req.user._id }, { $inc: { postsCount: 1 } });
  await post.populate(postPopulate());
  return success(
    res,
    { post: serializePost(post, { viewerId: req.user._id }) },
    201,
    'Post published'
  );
}

export async function getFeed(req, res) {
  const following = await Follower.find({ follower: req.user._id }).distinct('following');
  const authorIds = [req.user._id, ...following];
  return sendPostList(res, { author: { $in: authorIds } }, req, {
    sort: { createdAt: -1 },
  });
}

export async function getExplore(req, res) {
  const publicUsers = await User.find({ isPrivate: false }).distinct('_id');
  const query = req.user
    ? { author: { $in: publicUsers } }
    : { author: { $in: publicUsers } };
  return sendPostList(res, query, req, { sort: { createdAt: -1 } });
}

export async function getTrending(req, res) {
  const publicUsers = await User.find({ isPrivate: false }).distinct('_id');
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
  return sendPostList(
    res,
    { author: { $in: publicUsers }, createdAt: { $gte: since } },
    req,
    { sort: { likesCount: -1, commentsCount: -1, createdAt: -1 } }
  );
}

export async function searchPosts(req, res) {
  const query = (req.query.q || '').trim();
  if (!query) return success(res, { posts: [], pagination: paginate(1, 12, 0) });
  const publicUsers = await User.find({ isPrivate: false }).distinct('_id');
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return sendPostList(
    res,
    {
      author: { $in: publicUsers },
      $or: [
        { caption: { $regex: escaped, $options: 'i' } },
        { hashtags: { $regex: escaped.replace(/^#/, ''), $options: 'i' } },
      ],
    },
    req
  );
}

export async function getHashtags(req, res) {
  const posts = await Post.find({}, 'hashtags').lean();
  const counts = new Map();
  for (const post of posts) {
    for (const tag of post.hashtags || []) counts.set(tag, (counts.get(tag) || 0) + 1);
  }
  const tags = [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);
  return success(res, { hashtags: tags });
}

export async function getPost(req, res) {
  const post = await Post.findById(req.params.id).populate(postPopulate());
  if (!post) throw new ApiError(404, 'Post not found');
  if (!(await canViewAuthor(post.author._id, req.user?._id))) {
    throw new ApiError(403, 'This post is from a private account');
  }
  const sets = await engagementSets([post], req.user?._id);
  return success(res, { post: serializePost(post, { viewerId: req.user?._id, ...sets }) });
}

export async function getUserPosts(req, res) {
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) throw new ApiError(404, 'User not found');
  if (!(await canViewAuthor(user._id, req.user?._id))) {
    return success(res, { posts: [], pagination: paginate(1, 12, 0) });
  }
  return sendPostList(res, { author: user._id }, req, { sort: { createdAt: -1 } });
}

export async function getHashtagPosts(req, res) {
  const tag = req.params.tag.toLowerCase().replace(/^#/, '');
  const publicUsers = await User.find({ isPrivate: false }).distinct('_id');
  return sendPostList(
    res,
    { hashtags: tag, author: { $in: publicUsers } },
    req,
    { sort: { createdAt: -1 } }
  );
}

export async function getBookmarks(req, res) {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 50);
  const total = await Bookmark.countDocuments({ user: req.user._id });
  const bookmarks = await Bookmark.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
  const posts = await Post.find({ _id: { $in: bookmarks.map((b) => b.post) } })
    .populate(postPopulate());
  const ordered = bookmarks
    .map((b) => posts.find((p) => p._id.equals(b.post)))
    .filter(Boolean);
  const sets = await engagementSets(ordered, req.user._id);
  return success(res, {
    posts: serializeMany(ordered, req.user._id, sets.likedIds, sets.bookmarkedIds),
    pagination: paginate(page, limit, total),
  });
}

export async function updatePost(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  if (!post.author.equals(req.user._id)) throw new ApiError(403, 'You can only edit your own posts');

  const caption = req.body.caption !== undefined ? req.body.caption.trim() : post.caption;
  let images = post.images;
  if (req.body.removeImages) {
    const remove = JSON.parse(req.body.removeImages);
    if (Array.isArray(remove)) images = images.filter((name) => !remove.includes(name));
  }
  if (req.files?.length) images = [...images, ...req.files.map((file) => file.filename)];
  if (!caption && !images.length) throw new ApiError(400, 'A post needs a caption or an image');

  post.caption = caption;
  post.images = images;
  post.hashtags = extractHashtags(caption);
  await post.save();
  await post.populate(postPopulate());
  return success(
    res,
    { post: serializePost(post, { viewerId: req.user._id, likedIds: new Set(), bookmarkedIds: new Set() }) },
    200,
    'Post updated'
  );
}

export async function deletePost(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  if (!post.author.equals(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'You can only delete your own posts');
  }

  await Promise.all([
    Like.deleteMany({ post: post._id }),
    Bookmark.deleteMany({ post: post._id }),
    Comment.deleteMany({ post: post._id }),
    Notification.deleteMany({ post: post._id }),
    post.deleteOne(),
  ]);
  await User.updateOne({ _id: post.author }, { $inc: { postsCount: -1 } });
  return success(res, null, 200, 'Post deleted');
}

export async function toggleLike(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  const existing = await Like.findOne({ user: req.user._id, post: post._id });

  if (existing) {
    await existing.deleteOne();
    await Post.updateOne({ _id: post._id }, { $inc: { likesCount: -1 } });
    return success(res, { liked: false, likesCount: Math.max(post.likesCount - 1, 0) });
  }

  await Like.create({ user: req.user._id, post: post._id });
  await Post.updateOne({ _id: post._id }, { $inc: { likesCount: 1 } });
  await notify({
    io: req.app.get('io'),
    onlineUsers: req.app.get('onlineUsers'),
    recipient: post.author,
    actor: req.user._id,
    type: 'like',
    post: post._id,
  });

  return success(res, { liked: true, likesCount: post.likesCount + 1 });
}

export async function toggleBookmark(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  const existing = await Bookmark.findOne({ user: req.user._id, post: post._id });

  if (existing) {
    await existing.deleteOne();
    await Post.updateOne({ _id: post._id }, { $inc: { bookmarksCount: -1 } });
    return success(res, { bookmarked: false }, 200, 'Removed from bookmarks');
  }
  await Bookmark.create({ user: req.user._id, post: post._id });
  await Post.updateOne({ _id: post._id }, { $inc: { bookmarksCount: 1 } });
  return success(res, { bookmarked: true }, 200, 'Saved to bookmarks');
}

export async function reportPost(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  const alreadyReported = post.reports.some((report) => report.reporter.equals(req.user._id));
  if (alreadyReported) throw new ApiError(409, 'You have already reported this post');
  post.reports.push({ reporter: req.user._id, reason: req.body.reason || 'Inappropriate content' });
  await post.save();
  return success(res, null, 200, 'Report submitted. Thank you for keeping Verve safe.');
}
