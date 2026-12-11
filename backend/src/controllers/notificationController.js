import Notification from "../models/Notification.js";

// GET /api/notifications  — the logged-in user's own notifications.
export const myNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    const unread = notifications.filter((n) => !n.isRead).length;
    res.json({ success: true, count: notifications.length, unread, notifications });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/notifications/:id/read  — mark one as read (owner only).
export const markRead = async (req, res, next) => {
  try {
    const note = await Notification.findById(req.params.id);
    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Notification not found." });
    }
    if (String(note.user) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Not allowed." });
    }
    note.isRead = true;
    await note.save();
    res.json({ success: true, message: "Marked as read.", notification: note });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/notifications/read-all  — mark all of the user's as read.
export const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, isRead: false },
      { isRead: true }
    );
    res.json({ success: true, message: "All notifications marked as read." });
  } catch (error) {
    next(error);
  }
};
