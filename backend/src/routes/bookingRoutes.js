import express from "express";
import {
  checkAvailability,
  createBooking,
  myBookings,
  getBooking,
  cancelBooking,
  listAllBookings,
  approveBooking,
  rejectBooking,
} from "../controllers/bookingController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// Everything here needs a logged-in user.
router.get("/availability", protect, checkAvailability);
router.get("/mine", protect, myBookings);

// Admin views ALL bookings. Placed before "/:id" so "all" is not read
// as an id.
router.get("/all", protect, adminOnly, listAllBookings);

router.post("/", protect, createBooking);
router.get("/:id", protect, getBooking); // owner or admin (checked inside)
router.patch("/:id/cancel", protect, cancelBooking);

// Admin decisions
router.patch("/:id/approve", protect, adminOnly, approveBooking);
router.patch("/:id/reject", protect, adminOnly, rejectBooking);

export default router;
