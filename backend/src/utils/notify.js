import Notification from "../models/Notification.js";

// Small helper to store an in-app notification for a user.
// We swallow errors here so that a failed notification never blocks the
// main action (e.g. a booking still succeeds even if the note fails).
export const addNotification = async (userId, message, bookingId = null) => {
  try {
    await Notification.create({ user: userId, message, booking: bookingId });
  } catch (error) {
    console.error("Failed to create notification:", error.message);
  }
};
