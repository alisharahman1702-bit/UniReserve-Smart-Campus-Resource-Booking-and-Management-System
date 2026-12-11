import mongoose from "mongoose";

// An in-app message shown to one user (e.g. "Your booking was approved").
// Stored in the database and loaded through the normal API. We do NOT
// send email, SMS, push, or use WebSockets.
const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    // Optional link back to the booking this message is about.
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      default: null,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
