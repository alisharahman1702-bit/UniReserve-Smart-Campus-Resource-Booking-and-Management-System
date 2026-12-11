// ------------------------------------------------------------------
// verify.mjs — reliable verification that does NOT need a database.
//
// This container cannot run MongoDB, so full HTTP integration tests are
// listed in the manual testing checklist (README) to run locally. What
// we CAN verify deterministically here:
//   1. Every pure time/token helper behaves per the brief.
//   2. The overlap rule matches the brief's worked examples.
//   3. Constants exactly match the brief (7 categories, statuses, roles).
//   4. Every backend module imports cleanly (routes/controllers/app wire up).
//
// Run with:  node verify.mjs
// ------------------------------------------------------------------

let passed = 0;
let failed = 0;
const fails = [];

const check = (name, cond) => {
  if (cond) {
    passed += 1;
  } else {
    failed += 1;
    fails.push(name);
    console.log("  FAIL:", name);
  }
};

// ---- 1. Time helpers -------------------------------------------------
import {
  timeToMinutes,
  isValidDateString,
  nowInCampusTime,
  timesOverlap,
} from "./src/utils/time.js";

console.log("\n[1] Time helpers");
check("timeToMinutes 10:30 -> 630", timeToMinutes("10:30") === 630);
check("timeToMinutes 00:00 -> 0", timeToMinutes("00:00") === 0);
check("timeToMinutes 23:59 -> 1439", timeToMinutes("23:59") === 1439);
check("timeToMinutes rejects 24:00", timeToMinutes("24:00") === null);
check("timeToMinutes rejects 10:60", timeToMinutes("10:60") === null);
check("timeToMinutes rejects '9:30' (needs 2 digits)", timeToMinutes("9:30") === null);
check("timeToMinutes rejects non-string", timeToMinutes(1030) === null);

check("isValidDateString accepts 2026-09-13", isValidDateString("2026-09-13") === true);
check("isValidDateString rejects Feb 30", isValidDateString("2026-02-30") === false);
check("isValidDateString rejects 2026-13-01", isValidDateString("2026-13-01") === false);
check("isValidDateString rejects '13-09-2026'", isValidDateString("13-09-2026") === false);
check("isValidDateString rejects junk", isValidDateString("hello") === false);

const now = nowInCampusTime();
check("nowInCampusTime returns YYYY-MM-DD", /^\d{4}-\d{2}-\d{2}$/.test(now.dateStr));
check("nowInCampusTime minutes in range", now.minutesFromMidnight >= 0 && now.minutesFromMidnight <= 1439);

// ---- 2. Overlap rule (brief examples) --------------------------------
// Rule: newStart < existingEnd AND newEnd > existingStart
console.log("\n[2] Overlap rule  (newStart < existingEnd && newEnd > existingStart)");
const mins = (h, m = 0) => h * 60 + m;
// Existing approved: 10:00-12:00
const exS = mins(10), exE = mins(12);
check("09:00-10:00 adjacent-before -> free", timesOverlap(mins(9), mins(10), exS, exE) === false);
check("12:00-13:00 adjacent-after -> free", timesOverlap(mins(12), mins(13), exS, exE) === false);
check("11:00-13:00 overlaps tail -> clash", timesOverlap(mins(11), mins(13), exS, exE) === true);
check("09:00-11:00 overlaps head -> clash", timesOverlap(mins(9), mins(11), exS, exE) === true);
check("10:30-11:30 inside -> clash", timesOverlap(mins(10, 30), mins(11, 30), exS, exE) === true);
check("09:00-13:00 envelops -> clash", timesOverlap(mins(9), mins(13), exS, exE) === true);
check("08:00-09:00 fully before -> free", timesOverlap(mins(8), mins(9), exS, exE) === false);

// ---- 3. Token round-trip --------------------------------------------
console.log("\n[3] JWT token helper");
process.env.JWT_SECRET = process.env.JWT_SECRET || "verify-secret";
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const { signToken } = await import("./src/utils/token.js");
const jwt = (await import("jsonwebtoken")).default;
const token = signToken("64b2f0aa1234567890abcdef");
const decoded = jwt.verify(token, process.env.JWT_SECRET);
check("signToken embeds the user id", decoded.id === "64b2f0aa1234567890abcdef");
check("token has no password / role fields", !("role" in decoded) && !("passwordHash" in decoded));

// ---- 4. Constants integrity (brief-exact) ---------------------------
console.log("\n[4] Constants match the brief exactly");
const {
  RESOURCE_CATEGORIES,
  RESOURCE_STATUS,
  USER_ROLES,
  PUBLIC_ROLES,
  BOOKING_STATUS,
  CAMPUS_TIMEZONE,
} = await import("./src/utils/constants.js");

const EXPECTED_CATEGORIES = [
  "Computer Lab",
  "Seminar Room",
  "Auditorium",
  "Conference Room",
  "Sports Field",
  "Meeting Room",
  "Indoor Games Room",
];
check("exactly 7 categories", RESOURCE_CATEGORIES.length === 7);
check(
  "categories match brief verbatim & in order",
  JSON.stringify(RESOURCE_CATEGORIES) === JSON.stringify(EXPECTED_CATEGORIES)
);
check("booking statuses present", ["Pending", "Approved", "Rejected", "Cancelled", "Completed"].every((s) => BOOKING_STATUS.includes(s)));
check("public register roles are only student/teacher", JSON.stringify([...PUBLIC_ROLES].sort()) === JSON.stringify(["student", "teacher"]));
check("admin role exists but is not public", USER_ROLES.includes("admin") && !PUBLIC_ROLES.includes("admin"));
check("resource statuses correct", ["Available", "Unavailable", "Maintenance"].every((s) => RESOURCE_STATUS.includes(s)));
check("campus timezone is Asia/Dhaka (UTC+6)", CAMPUS_TIMEZONE.includes("Asia/Dhaka") && CAMPUS_TIMEZONE.includes("UTC+6"));

// ---- 5. Import smoke test (all wiring loads) ------------------------
console.log("\n[5] Every backend module imports cleanly");
const modules = [
  "./src/models/User.js",
  "./src/models/Resource.js",
  "./src/models/Booking.js",
  "./src/models/Notification.js",
  "./src/middleware/auth.js",
  "./src/middleware/errorHandler.js",
  "./src/controllers/authController.js",
  "./src/controllers/resourceController.js",
  "./src/controllers/bookingController.js",
  "./src/controllers/notificationController.js",
  "./src/controllers/adminController.js",
  "./src/routes/authRoutes.js",
  "./src/routes/resourceRoutes.js",
  "./src/routes/bookingRoutes.js",
  "./src/routes/notificationRoutes.js",
  "./src/routes/adminRoutes.js",
  "./src/utils/notify.js",
  "./src/app.js",
];
for (const m of modules) {
  try {
    await import(m);
    check(`import ${m}`, true);
  } catch (e) {
    check(`import ${m}  (${e.message})`, false);
  }
}

// ---- Summary ---------------------------------------------------------
console.log("\n" + "=".repeat(52));
console.log(`RESULT: ${passed} passed, ${failed} failed`);
if (failed) {
  console.log("Failing checks:\n - " + fails.join("\n - "));
  process.exit(1);
} else {
  console.log("All database-independent checks passed.");
}
