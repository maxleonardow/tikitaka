const JsonStore = require('../utils/jsonStore');
const store = new JsonStore('notifications.json');

function createNotification(code, receivers, model, sender, isComplete = false) {
  const notification = store.add({
    code,
    model_id: model.id,
    model_type: model.type,
    model_name: model.name,
    model_img: model.img || null,
    sender_id: sender.id,
    sender_name: sender.name,
    sender_img: sender.img || '/uploads/default/user.jpeg',
    receivers: receivers.map(uid => ({
      user_id: uid,
      is_read: false,
      is_complete: isComplete
    }))
  });
  return notification;
}

function getUserNotifications(userId, page = 1, limit = 20) {
  const all = store.find(n => n.receivers.some(r => r.user_id === userId))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const offset = (page - 1) * limit;
  const data = all.slice(offset, offset + limit).map(n => {
    const receiver = n.receivers.find(r => r.user_id === userId);
    return {
      ...n,
      is_read: receiver ? receiver.is_read : false,
      is_complete: receiver ? receiver.is_complete : false,
      receivers: undefined
    };
  });

  return {
    data,
    meta: {
      current_page: page,
      per_page: limit,
      total: all.length,
      last_page: Math.ceil(all.length / limit)
    }
  };
}

function markAsRead(notificationId, userId) {
  const notif = store.getById(notificationId);
  if (!notif) return null;
  const receiver = notif.receivers.find(r => r.user_id === userId);
  if (receiver) receiver.is_read = true;
  store.update(notificationId, { receivers: notif.receivers });
  return notif;
}

function markAllAsRead(userId) {
  const notifs = store.find(n => n.receivers.some(r => r.user_id === userId && !r.is_read));
  for (const notif of notifs) {
    const receiver = notif.receivers.find(r => r.user_id === userId);
    if (receiver) receiver.is_read = true;
    store.update(notif.id, { receivers: notif.receivers });
  }
}

function markAsComplete(notificationId, userId) {
  const notif = store.getById(notificationId);
  if (!notif) return null;
  const receiver = notif.receivers.find(r => r.user_id === userId);
  if (receiver) receiver.is_complete = true;
  store.update(notificationId, { receivers: notif.receivers });
  return notif;
}

function getPendingCounts(userId) {
  const all = store.find(n => n.receivers.some(r => r.user_id === userId));
  let unread = 0;
  let uncomplete = 0;
  for (const n of all) {
    const r = n.receivers.find(r => r.user_id === userId);
    if (r && !r.is_read) unread++;
    if (r && !r.is_complete) uncomplete++;
  }
  return { unread, uncomplete };
}

module.exports = { createNotification, getUserNotifications, markAsRead, markAllAsRead, markAsComplete, getPendingCounts };
