import Notification from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { serializeNotification } from '../utils/serialize.js';
import { paginate, success } from '../utils/response.js';

export async function getNotifications(req, res) {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 50);
  const total = await Notification.countDocuments({ recipient: req.user._id });
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('actor', 'username fullName avatar');
  const unread = await Notification.countDocuments({ recipient: req.user._id, read: false });
  return success(res, {
    notifications: notifications.map(serializeNotification),
    unread,
    pagination: paginate(page, limit, total),
  });
}

export async function getUnreadCount(req, res) {
  const unread = await Notification.countDocuments({ recipient: req.user._id, read: false });
  return success(res, { unread });
}

export async function markRead(req, res) {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { read: true },
    { new: true }
  );
  if (!notification) throw new ApiError(404, 'Notification not found');
  return success(res, { id: notification._id.toString(), read: true });
}

export async function markAllRead(req, res) {
  await Notification.updateMany({ recipient: req.user._id, read: false }, { read: true });
  const io = req.app.get('io');
  const socketId = req.app.get('onlineUsers')?.get(req.user._id.toString());
  if (io && socketId) io.to(socketId).emit('notification:count', 0);
  return success(res, null, 200, 'All notifications marked as read');
}

export async function deleteNotification(req, res) {
  const notification = await Notification.findOneAndDelete({
    _id: req.params.id,
    recipient: req.user._id,
  });
  if (!notification) throw new ApiError(404, 'Notification not found');
  return success(res, null, 200, 'Notification removed');
}
