import mongoose from "mongoose";
import { RESOURCE_CATEGORIES, RESOURCE_STATUS } from "../utils/constants.js";

// A single physical room or field. Each real room is one record with its
// own id and category. "status" is the OPERATIONAL status of the room.
// Whether it is free at a given time is a separate availability check.
const resourceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Resource name is required"],
      trim: true,
    },
    category: {
      type: String,
      enum: RESOURCE_CATEGORIES, // must be one of the exact seven
      required: [true, "Category is required"],
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, "Capacity is required"],
      min: [1, "Capacity must be at least 1"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    // Free-text list of facilities, e.g. "Projector, AC, 30 PCs".
    facilities: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: RESOURCE_STATUS,
      default: "Available",
    },
    // We do NOT download external images. This optional field stores a
    // local file name only (e.g. "lab1.png"); the UI falls back to a
    // clean text card / placeholder when it is empty.
    image: {
      type: String,
      default: "",
      trim: true,
    },
    // Instead of deleting a resource (which would break booking history),
    // admins archive it. Archived resources are hidden from booking.
    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Resource = mongoose.model("Resource", resourceSchema);
export default Resource;
