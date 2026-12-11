// ------------------------------------------------------------------
// Small time helpers used by booking validation and conflict checks.
//
// We store booking date as a plain string "YYYY-MM-DD" and the start/end
// as "HH:MM" 24-hour strings. All times mean Bangladesh campus time.
// Keeping them as simple strings (not full Date objects) keeps the
// beginner logic easy to read and avoids timezone confusion.
// ------------------------------------------------------------------

// Turn "HH:MM" into total minutes from midnight, e.g. "10:30" -> 630.
// Returns null if the format is wrong.
export const timeToMinutes = (hhmm) => {
  if (typeof hhmm !== "string") return null;
  const match = hhmm.match(/^(\d{2}):(\d{2})$/);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;

  return hours * 60 + minutes;
};

// Check a date string is a real "YYYY-MM-DD" calendar date.
export const isValidDateString = (dateStr) => {
  if (typeof dateStr !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;

  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  // Re-build the parts and confirm nothing rolled over (e.g. Feb 30).
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
};

// Get "now" expressed in Bangladesh time (UTC+6) as parts we can compare.
// We add 6 hours to the real UTC time to shift into BST.
export const nowInCampusTime = () => {
  const nowUtc = new Date();
  const bstMillis = nowUtc.getTime() + 6 * 60 * 60 * 1000;
  const bst = new Date(bstMillis);

  const yyyy = bst.getUTCFullYear();
  const mm = String(bst.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(bst.getUTCDate()).padStart(2, "0");
  const minutesFromMidnight = bst.getUTCHours() * 60 + bst.getUTCMinutes();

  return {
    dateStr: `${yyyy}-${mm}-${dd}`,
    minutesFromMidnight,
  };
};

// The core overlap rule required by the brief:
//   newStart < existingEnd AND newEnd > existingStart
// All four inputs are minute numbers. Returns true when they clash.
export const timesOverlap = (newStart, newEnd, existingStart, existingEnd) => {
  return newStart < existingEnd && newEnd > existingStart;
};
