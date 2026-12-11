import User from "../models/User.js";
import Resource from "../models/Resource.js";
import Booking from "../models/Booking.js";

// GET /api/admin/users  (admin only) — list registered users.
export const listUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/dashboard  (admin only) — totals for the dashboard.
export const dashboard = async (req, res, next) => {
  try {
    const [totalUsers, totalResources, totalBookings, pending] = await Promise.all([
      User.countDocuments(),
      Resource.countDocuments({ isArchived: false }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "Pending" }),
    ]);

    res.json({
      success: true,
      totals: { totalUsers, totalResources, totalBookings, pendingBookings: pending },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/report  (admin only) — simple usage numbers.
// Uses real database data: counts by status and counts per resource.
export const usageReport = async (req, res, next) => {
  try {
    // Count bookings grouped by status.
    const byStatusRaw = await Booking.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const byStatus = {};
    byStatusRaw.forEach((row) => {
      byStatus[row._id] = row.count;
    });

    // Count bookings grouped by resource (top resources first).
    const perResourceRaw = await Booking.aggregate([
      { $group: { _id: "$resourceNameSnapshot", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const perResource = perResourceRaw.map((row) => ({
      resource: row._id || "(archived/unknown)",
      count: row.count,
    }));

    res.json({ success: true, byStatus, perResource });
  } catch (error) {
    next(error);
  }
};
