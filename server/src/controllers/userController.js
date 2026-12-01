import User from '../models/User.js';
import Follower from '../models/Follower.js';
import Post from '../models/Post.js';
import { ApiError } from '../utils/ApiError.js';
import { serializeUser } from '../utils/serialize.js';
import { paginate, success } from '../utils/response.js';
import { notify } from '../utils/notifications.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function getMe(req, res) {
  return success(res, { user: serializeUser(req.user, req.user._id) });
}

export async function updateMe(req, res) {
  const allowed = ['fullName', 'bio', 'location', 'website', 'isPrivate', 'username'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  if (updates.username) updates.username = updates.username.toLowerCase().trim();

  const taken = await User.findOne({
    username: updates.username,
    _id: { $ne: req.user._id },
  });
  if (taken) throw new ApiError(409, 'Username is already taken');

  const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, {
    new: true,
    runValidators: true,
  });
  return success(res, { user: serializeUser(user, user._id) }, 200, 'Profile updated');
}

export async function changeUsername(req, res) {
  const username = req.body.username.toLowerCase().trim();
  const taken = await User.findOne({ username, _id: { $ne: req.user._id } });
  if (taken) throw new ApiError(409, 'Username is already taken');
  const user = await User.findByIdAndUpdate(req.user._id, { username }, { new: true });
  return success(res, { user: serializeUser(user, user._id) }, 200, 'Username updated');
}

export async function changePassword(req, res) {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new ApiError(401, 'Current password is incorrect');
  }
  user.password = req.body.newPassword;
  await user.save();
  return success(res, null, 200, 'Password updated');
}

export async function updateAvatar(req, res) {
  if (!req.file) throw new ApiError(400, 'Please choose an image');
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: req.file.filename },
    { new: true }
  );
  return success(res, { user: serializeUser(user, user._id) }, 200, 'Profile picture updated');
}

export async function updateCover(req, res) {
  if (!req.file) throw new ApiError(400, 'Please choose an image');
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { cover: req.file.filename },
    { new: true }
  );
  return success(res, { user: serializeUser(user, user._id) }, 200, 'Cover photo updated');
}

export async function setPrivacy(req, res) {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { isPrivate: Boolean(req.body.isPrivate) },
    { new: true }
  );
  return success(res, { user: serializeUser(user, user._id) }, 200, 'Privacy setting saved');
}

export async function getProfile(req, res) {
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) throw new ApiError(404, 'User not found');

  const viewerId = req.user?._id;
  const isSelf = viewerId?.toString() === user._id.toString();
  let isFollowing = false;
  if (viewerId && !isSelf) {
    isFollowing = Boolean(await Follower.exists({ follower: viewerId, following: user._id }));
  }
  const canSeePosts = !user.isPrivate || isSelf || isFollowing;

  return success(res, {
    user: serializeUser(user, viewerId),
    isFollowing,
    canSeePosts,
  });
}

export async function searchUsers(req, res) {
  const query = (req.query.q || '').trim();
  if (!query) return success(res, { users: [] });

  const filters = {
    $or: [
      { username: { $regex: escapeRegex(query), $options: 'i' } },
      { fullName: { $regex: escapeRegex(query), $options: 'i' } },
      { bio: { $regex: escapeRegex(query), $options: 'i' } },
    ],
  };
  if (req.user?._id) filters._id = { $ne: req.user._id };

  const users = await User.find(filters)
    .limit(20)
    .sort({ followersCount: -1 });

  return success(res, { users: users.map((user) => serializeUser(user, req.user?._id)) });
}

export async function suggestions(req, res) {
  const followed = req.user
    ? (await Follower.find({ follower: req.user._id }).distinct('following')).concat(req.user._id)
    : [];
  const users = await User.find({ _id: { $nin: followed } })
    .sort({ followersCount: -1, createdAt: -1 })
    .limit(6);
  return success(res, { users: users.map((user) => serializeUser(user, req.user?._id)) });
}

export async function toggleFollow(req, res) {
  const target = await User.findById(req.params.id);
  if (!target) throw new ApiError(404, 'User not found');
  if (target._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot follow yourself');
  }

  const existing = await Follower.findOne({
    follower: req.user._id,
    following: target._id,
  });

  if (existing) {
    await existing.deleteOne();
    await User.updateOne({ _id: req.user._id }, { $inc: { followingCount: -1 } });
    await User.updateOne({ _id: target._id }, { $inc: { followersCount: -1 } });
    return success(res, { isFollowing: false }, 200, `Unfollowed @${target.username}`);
  }

  await Follower.create({ follower: req.user._id, following: target._id });
  await User.updateOne({ _id: req.user._id }, { $inc: { followingCount: 1 } });
  await User.updateOne({ _id: target._id }, { $inc: { followersCount: 1 } });
  const io = req.app.get('io');
  const onlineUsers = req.app.get('onlineUsers');
  await notify({
    io,
    onlineUsers,
    recipient: target._id,
    actor: req.user._id,
    type: 'follow',
  });
  return success(res, { isFollowing: true }, 200, `Following @${target.username}`);
}

async function getRelationList(req, res, mode) {
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) throw new ApiError(404, 'User not found');

  const match = mode === 'followers' ? { following: user._id } : { follower: user._id };
  const idField = mode === 'followers' ? 'follower' : 'following';
  const page = Number(req.query.page) || 1;
  const limit = Math.min(Number(req.query.limit) || 20, 50);
  const total = await Follower.countDocuments(match);
  const relations = await Follower.find(match)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate(idField);

  const viewerFollowing = req.user
    ? await Follower.find({ follower: req.user._id }).distinct('following')
    : [];

  const users = relations
    .map((relation) => relation[idField])
    .filter(Boolean)
    .map((related) => ({
      ...serializeUser(related, req.user?._id),
      isFollowing: viewerFollowing.some((id) => id.toString() === related._id.toString()),
    }));

  return success(res, { users, pagination: paginate(page, limit, total) });
}

export const getFollowers = (req, res) => getRelationList(req, res, 'followers');
export const getFollowing = (req, res) => getRelationList(req, res, 'following');

export async function deleteMe(req, res) {
  const userId = req.user._id;
  const posts = await Post.find({ author: userId }).distinct('_id');
  await Promise.all([
    Post.deleteMany({ author: userId }),
    Follower.deleteMany({ $or: [{ follower: userId }, { following: userId }] }),
    User.deleteMany({ _id: userId }),
  ]);
  // Remove engagement records tied to deleted posts.
  const { default: Like } = await import('../models/Like.js');
  const { default: Bookmark } = await import('../models/Bookmark.js');
  const { default: Comment } = await import('../models/Comment.js');
  await Promise.all([
    Like.deleteMany({ $or: [{ user: userId }, { post: { $in: posts } }] }),
    Bookmark.deleteMany({ $or: [{ user: userId }, { post: { $in: posts } }] }),
    Comment.deleteMany({ $or: [{ author: userId }, { post: { $in: posts } }] }),
  ]);
  res.clearCookie('token');
  return success(res, null, 200, 'Account deleted');
}
