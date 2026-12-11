import Booking from "../models/Booking.js";
import Resource from "../models/Resource.js";
import { addNotification } from "../utils/notify.js";
import { sendBookingDecisionEmail } from "../utils/sendBookingEmail.js";
import {
  timeToMinutes,
  isValidDateString,
  nowInCampusTime,
  timesOverlap,
} from "../utils/time.js";

// ------------------------------------------------------------------
// Shared validation used by both the availability check and creation.
// Returns { ok:true, values } or { ok:false, message }.
// ------------------------------------------------------------------
const validateBookingInput = ({ date, startTime, endTime, participants }) => {
  if (!date || !startTime || !endTime) {
    return { ok: false, message: "Date, start time and end time are required." };
  }
  if (!isValidDateString(date)) {
    return { ok: false, message: "Date must be a valid YYYY-MM-DD value." };
  }

  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  if (start === null || end === null) {
    return { ok: false, message: "Times must be in HH:MM 24-hour format." };
  }
  if (end <= start) {
    return { ok: false, message: "End time must be after start time." };
  }

  // Booking window: today through the next 4 campus-calendar days.
  const now = nowInCampusTime();

  // Use UTC arithmetic because date and now.dateStr are YYYY-MM-DD values.
  // This avoids server/computer timezone shifts around midnight.
  const selectedDate = new Date(`${date}T00:00:00.000Z`);
  const minimumDate = new Date(`${now.dateStr}T00:00:00.000Z`);
  const maximumDate = new Date(minimumDate);
  maximumDate.setUTCDate(maximumDate.getUTCDate() + 4);

  if (selectedDate < minimumDate) {
    return {
      ok: false,
      message: "Booking date cannot be in the past.",
    };
  }

  if (selectedDate > maximumDate) {
    return {
      ok: false,
      message: "Bookings can only be made for today or the next 4 days.",
    };
  }

  // Only today's booking time must be later than the current campus time.
  if (date === now.dateStr && start < now.minutesFromMidnight) {
    return { ok: false, message: "Booking start time cannot be in the past." };
  }

  return { ok: true, values: { start, end } };
};

// ------------------------------------------------------------------
// Core conflict check. An APPROVED booking on the same resource + date
// that overlaps the requested window blocks the request.
// Rejected / Cancelled bookings never block. Optionally ignore one id
// (used when re-checking a specific pending booking at approval time).
// ------------------------------------------------------------------
const findApprovedConflict = async (resourceId, date, start, end, ignoreId = null) => {
  const approved = await Booking.find({
    resource: resourceId,
    date,
    status: "Approved",
  });

  return approved.find((b) => {
    if (ignoreId && String(b._id) === String(ignoreId)) return false;
    const exStart = timeToMinutes(b.startTime);
    const exEnd = timeToMinutes(b.endTime);
    return timesOverlap(start, end, exStart, exEnd);
  });
};

// GET /api/bookings/availability?resource=ID&date=YYYY-MM-DD&startTime=HH:MM&endTime=HH:MM
// Public-ish helper (requires login) so a user can check before booking.
export const checkAvailability = async (req, res, next) => {
  try {
    const { resource, date, startTime, endTime } = req.query;

    const resourceDoc = await Resource.findById(resource);
    if (!resourceDoc || resourceDoc.isArchived) {
      return res
        .status(404)
        .json({ success: false, message: "Resource not found." });
    }

    // Always return the approved bookings for that day so the UI can list
    // the busy slots, even if the caller did not pass a time window.
    const approvedForDay = await Booking.find({
      resource,
      date,
      status: "Approved",
    }).select("startTime endTime purpose");

    // If a full window was given, tell them if it is free.
    if (startTime && endTime) {
      const check = validateBookingInput({
        date,
        startTime,
        endTime,
        participants: 1,
      });
      if (!check.ok) {
        return res.status(400).json({ success: false, message: check.message });
      }

      const operational = resourceDoc.status === "Available";
      const conflict = await findApprovedConflict(
        resource,
        date,
        check.values.start,
        check.values.end
      );

      return res.json({
        success: true,
        operational,
        available: operational && !conflict,
        reason: !operational
          ? `Resource is currently marked "${resourceDoc.status}".`
          : conflict
          ? "That time overlaps an already approved booking."
          : "This time slot is free.",
        approvedForDay,
      });
    }

    // No window: just return the day's approved bookings.
    res.json({ success: true, approvedForDay });
  } catch (error) {
    next(error);
  }
};

// POST /api/bookings  (logged-in users)
export const createBooking = async (req, res, next) => {
  try {
    const { resource, date, startTime, endTime, purpose, participants, notes } =
      req.body;

    if (!resource || !purpose || participants === undefined) {
      return res.status(400).json({
        success: false,
        message: "Resource, purpose and participants are required.",
      });
    }

    // Participant count must be a positive whole number.
    const count = Number(participants);
    if (!Number.isInteger(count) || count < 1) {
      return res.status(400).json({
        success: false,
        message: "Participants must be a positive whole number.",
      });
    }

    const check = validateBookingInput({ date, startTime, endTime, participants });
    if (!check.ok) {
      return res.status(400).json({ success: false, message: check.message });
    }

    const resourceDoc = await Resource.findById(resource);
    if (!resourceDoc || resourceDoc.isArchived) {
      return res
        .status(404)
        .json({ success: false, message: "Resource not found." });
    }
    if (resourceDoc.status !== "Available") {
      return res.status(400).json({
        success: false,
        message: `Resource is not operational (status: ${resourceDoc.status}).`,
      });
    }
    if (count > resourceDoc.capacity) {
      return res.status(400).json({
        success: false,
        message: `Participants (${count}) exceed capacity (${resourceDoc.capacity}).`,
      });
    }

    // Block if it overlaps an already APPROVED booking.
    const conflict = await findApprovedConflict(
      resource,
      date,
      check.values.start,
      check.values.end
    );
    if (conflict) {
      return res.status(409).json({
        success: false,
        message:
          "This time overlaps an already approved booking. Please choose another slot.",
      });
    }

    // Identity always comes from the token (req.user), never the body.
    const booking = await Booking.create({
      user: req.user._id,
      resource: resourceDoc._id,
      resourceNameSnapshot: resourceDoc.name,
      date,
      startTime,
      endTime,
      purpose,
      participants: count,
      notes: notes || "",
      status: "Pending",
    });

    await addNotification(
      req.user._id,
      `Your booking request for "${resourceDoc.name}" on ${date} (${startTime}-${endTime}) was submitted and is Pending.`,
      booking._id
    );

    res.status(201).json({
      success: true,
      message: "Booking request submitted (Pending approval).",
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// Turn stored status into a shown status: an Approved booking whose end
// time has passed is shown as "Completed". We store Approved and DERIVE
// Completed at read time (documented in README).
const withDerivedStatus = (booking) => {
  const obj = booking.toObject ? booking.toObject() : booking;
  if (obj.status === "Approved") {
    const now = nowInCampusTime();
    const end = timeToMinutes(obj.endTime);
    if (obj.date < now.dateStr || (obj.date === now.dateStr && end <= now.minutesFromMidnight)) {
      obj.status = "Completed";
    }
  }
  return obj;
};

// GET /api/bookings/mine  (logged-in users) — only their own bookings.
export const myBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("resource", "name category location")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      bookings: bookings.map(withDerivedStatus),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/bookings/:id  — owner OR admin only.
export const getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("resource", "name category location capacity")
      .populate("user", "name email role");

    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found." });
    }

    const isOwner = String(booking.user._id) === String(req.user._id);
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res
        .status(403)
        .json({ success: false, message: "You cannot view this booking." });
    }

    res.json({ success: true, booking: withDerivedStatus(booking) });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/bookings/:id/cancel  — owner cancels own Pending/Approved
// booking before its start time.
export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found." });
    }
    if (String(booking.user) !== String(req.user._id)) {
      return res
        .status(403)
        .json({ success: false, message: "You can only cancel your own booking." });
    }
    if (!["Pending", "Approved"].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: `Only Pending or Approved bookings can be cancelled (current: ${booking.status}).`,
      });
    }

    // Must be before the booking start time (campus time), same-day only.
    const now = nowInCampusTime();
    const start = timeToMinutes(booking.startTime);
    const alreadyStarted =
      booking.date < now.dateStr ||
      (booking.date === now.dateStr && start <= now.minutesFromMidnight);
    if (alreadyStarted) {
      return res.status(400).json({
        success: false,
        message: "This booking has already started and cannot be cancelled.",
      });
    }

    booking.status = "Cancelled";
    await booking.save();

    await addNotification(
      req.user._id,
      `You cancelled your booking for "${booking.resourceNameSnapshot}" on ${booking.date}.`,
      booking._id
    );

    res.json({ success: true, message: "Booking cancelled.", booking });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------------
// Admin: list all bookings (optionally filter by ?status=Pending).
// ------------------------------------------------------------------
export const listAllBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .populate("resource", "name category")
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      bookings: bookings.map(withDerivedStatus),
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/bookings/:id/approve  (admin only)
// Re-checks the conflict immediately before approving (brief section 8).
export const approveBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found." });
    }
    if (booking.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `Only Pending bookings can be approved (current: ${booking.status}).`,
      });
    }

    const resourceDoc = await Resource.findById(booking.resource);
    if (!resourceDoc || resourceDoc.isArchived) {
      return res
        .status(400)
        .json({ success: false, message: "Resource no longer available." });
    }
    if (resourceDoc.status !== "Available") {
      return res.status(400).json({
        success: false,
        message: `Resource is not operational (status: ${resourceDoc.status}).`,
      });
    }

    // RE-CHECK the conflict at approval time, ignoring this booking id.
    const start = timeToMinutes(booking.startTime);
    const end = timeToMinutes(booking.endTime);
    const conflict = await findApprovedConflict(
      booking.resource,
      booking.date,
      start,
      end,
      booking._id
    );
    if (conflict) {
      return res.status(409).json({
        success: false,
        message:
          "Cannot approve: this slot now overlaps another approved booking.",
      });
    }

    booking.status = "Approved";
    booking.decidedBy = req.user._id;
    booking.rejectionReason = "";
    await booking.save();

    await addNotification(
      booking.user,
      `Your booking for "${booking.resourceNameSnapshot}" on ${booking.date} (${booking.startTime}-${booking.endTime}) was APPROVED.`,
      booking._id
    );

    // Email failure must not undo an already approved booking.
    try {
      const populatedBooking = await Booking.findById(booking._id)
        .populate("user", "name email")
        .populate("resource", "name location");

      await sendBookingDecisionEmail(populatedBooking);
    } catch (emailError) {
      console.error("Approval email could not be sent:", emailError.message);
    }

    res.json({ success: true, message: "Booking approved.", booking });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/bookings/:id/reject  (admin only) — reason required.
export const rejectBooking = async (req, res, next) => {
  try {
    const { reason } = req.body;
    if (!reason || !reason.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "A rejection reason is required." });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found." });
    }
    if (booking.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `Only Pending bookings can be rejected (current: ${booking.status}).`,
      });
    }

    booking.status = "Rejected";
    booking.rejectionReason = reason.trim();
    booking.decidedBy = req.user._id;
    await booking.save();

    await addNotification(
      booking.user,
      `Your booking for "${booking.resourceNameSnapshot}" on ${booking.date} was REJECTED. Reason: ${reason.trim()}`,
      booking._id
    );

    // Email failure must not undo an already rejected booking.
    try {
      const populatedBooking = await Booking.findById(booking._id)
        .populate("user", "name email")
        .populate("resource", "name location");

      await sendBookingDecisionEmail(populatedBooking);
    } catch (emailError) {
      console.error("Rejection email could not be sent:", emailError.message);
    }

    res.json({ success: true, message: "Booking rejected.", booking });
  } catch (error) {
    next(error);
  }
};
