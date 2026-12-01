import Notification from '../models/Notification.js';

/**
 * Creates a notification and pushes it to the recipient's live socket room.
 * Message delivery is best-effort; persistence is always awaited first.
 */
export async function notify({ io, onlineUsers, recipient, actor, type, post, comment }) {
  if (String(recipient) === String(actor)) return null;

  const notification = await Notification.create({
    recipient,
    actor,
    type,
    post,
    comment,
  });

  await notification.populate('actor', 'username fullName avatar');
  const socketId = onlineUsers?.get(String(recipient));
  if (io && socketId) {
    io.to(socketId).emit('notification', {
      ...notification.toObject(),
      id: notification._id.toString(),
    });
    io.to(socketId).emit('notification:count', await Notification.countDocuments({ recipient, read: false }));
  }
  return notification;
}
