// The SEVEN resource categories, in the exact wording required by the brief.
// Kept in one place so the dropdowns and filters can never drift apart.
export const RESOURCE_CATEGORIES = [
  "Computer Lab",
  "Seminar Room",
  "Auditorium",
  "Conference Room",
  "Sports Field",
  "Meeting Room",
  "Indoor Games Room",
];

// Operational status a resource can be in (set by admin).
export const RESOURCE_STATUS = ["Available", "Unavailable", "Maintenance"];

// daisyUI badge colour for each booking status (Completed is derived by the
// backend at read time from an Approved booking whose end time has passed).
export const BOOKING_STATUS_BADGE = {
  Pending: "badge-warning",
  Approved: "badge-success",
  Rejected: "badge-error",
  Cancelled: "badge-neutral",
  Completed: "badge-info",
};

// daisyUI badge colour for resource operational status.
export const RESOURCE_STATUS_BADGE = {
  Available: "badge-success",
  Unavailable: "badge-error",
  Maintenance: "badge-warning",
};
