import mongoose from "mongoose";
import { BOOKING_STATUS } from "../utils/constants.js";

// One booking request made by a user for one resource on one day.
// Date is "YYYY-MM-DD", start/end are "HH:MM" (24h) in campus time.
const bookingSchema = new mongoose.Schema(
  {
    // Who made the booking. Always taken from the JWT, never from the body.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    resource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resource",
      required: true,
    },
    // We copy the resource name at booking time so history still reads
    // clearly even if the resource is later archived or renamed.
    resourceNameSnapshot: {
      type: String,
      default: "",
    },
    date: {
      type: String, // "YYYY-MM-DD"
      required: true,
    },
    startTime: {
      type: String, // "HH:MM"
      required: true,
    },
    endTime: {
      type: String, // "HH:MM"
      required: true,
    },
    purpose: {
      type: String,
      required: [true, "Purpose is required"],
      trim: true,
    },
    participants: {
      type: Number,
      required: [true, "Expected participants is required"],
      min: [1, "Participants must be at least 1"],
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: BOOKING_STATUS,
      default: "Pending",
    },
    // Filled in only when an admin rejects the request.
    rejectionReason: {
      type: String,
      default: "",
    },
    // Which admin made the approve/reject decision (for history).
    decidedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

// Helpful index: conflict checks always query by resource + date.
bookingSchema.index({ resource: 1, date: 1, status: 1 });

const Booking = mongoose.model("Booking", bookingSchema);
export default Booking;
