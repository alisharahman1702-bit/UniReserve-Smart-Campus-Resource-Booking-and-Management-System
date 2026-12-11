// ------------------------------------------------------------------
// Central place for fixed values used across the whole backend.
// Defining them once prevents typos and keeps the 7 categories exact.
// ------------------------------------------------------------------

// The EXACT seven resource categories. Do not rename, merge, or add.
export const RESOURCE_CATEGORIES = [
  "Computer Lab",
  "Seminar Room",
  "Auditorium",
  "Conference Room",
  "Sports Field",
  "Meeting Room",
  "Indoor Games Room",
];

// Operational status of a physical resource (NOT the same as being booked).
export const RESOURCE_STATUS = ["Available", "Unavailable", "Maintenance"];

// User roles. "admin" can never be chosen at public registration.
export const USER_ROLES = ["student", "teacher", "admin"];

// Roles a normal person is allowed to pick on the Register page.
export const PUBLIC_ROLES = ["student", "teacher"];

// Booking life-cycle statuses.
export const BOOKING_STATUS = [
  "Pending",
  "Approved",
  "Rejected",
  "Cancelled",
  "Completed",
];

// The whole system uses Bangladesh campus time.
// Bangladesh Standard Time is UTC+6 and does not use daylight saving.
export const CAMPUS_TIMEZONE = "Asia/Dhaka (UTC+6, Bangladesh Standard Time)";
