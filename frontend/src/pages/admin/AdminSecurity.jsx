import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  ShieldCheck,
  Lock,
  KeyRound,
  UserCheck,
  UserX,
  Users,
  Check,
  X,
  Minus,
  Clock3,
  ArrowRight,
  Terminal,
  Archive,
  EyeOff,
  Fingerprint,
  Timer,
} from "lucide-react";

import { apiFetch, getToken } from "../../utils/api";
import { useAuth } from "../../context/AuthContext";
import Loading from "../../components/ui/Loading";

// ------------------------------------------------------------------
// Small helpers
// ------------------------------------------------------------------

// Read the (public) payload of a JWT in the browser. This does NOT verify the
// signature — the server does that. We only use it to show when the current
// login started and when it expires.
const readTokenPayload = (token) => {
  try {
    const part = token.split(".")[1];
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};

const formatDateTime = (seconds) =>
  seconds
    ? new Date(seconds * 1000).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

// "6d 23h" style text for the time left on the login token.
const timeLeft = (expSeconds) => {
  if (!expSeconds) return "—";
  const ms = expSeconds * 1000 - Date.now();
  if (ms <= 0) return "Expired";
  const totalHours = Math.floor(ms / 3600000);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  if (days > 0) return `${days}d ${hours}h`;
  const minutes = Math.floor((ms % 3600000) / 60000);
  return `${hours}h ${minutes}m`;
};

const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

// ------------------------------------------------------------------
// Static content (describes how the real code works)
// ------------------------------------------------------------------
const STEPS = [
  {
    number: "01",
    icon: Terminal,
    title: "Setup script only",
    text: "Admins are created by a script on the server. No page or form can create one.",
    numberColor: "bg-blue-600",
    iconColor: "bg-blue-100 text-blue-700",
  },
  {
    number: "02",
    icon: UserX,
    title: "Sign-up is locked",
    text: "Public registration accepts only student or teacher. Any other role is ignored.",
    numberColor: "bg-cyan-600",
    iconColor: "bg-cyan-100 text-cyan-700",
  },
  {
    number: "03",
    icon: KeyRound,
    title: "Signed login token",
    text: "Login returns a JWT that stores only your user id, nothing else.",
    numberColor: "bg-emerald-600",
    iconColor: "bg-emerald-100 text-emerald-700",
  },
  {
    number: "04",
    icon: Fingerprint,
    title: "Role re-checked",
    text: "The server reloads you from the database every time. It never trusts a role sent by the browser.",
    numberColor: "bg-orange-500",
    iconColor: "bg-orange-100 text-orange-700",
  },
  {
    number: "05",
    icon: ShieldCheck,
    title: "Admin-only gates",
    text: "Admin API routes answer 403 to non-admins, and admin pages redirect them away.",
    numberColor: "bg-teal-600",
    iconColor: "bg-teal-100 text-teal-700",
  },
];

// Who can do what (matches the real route guards).
const ACCESS_ROWS = [
  { action: "Browse resources and details", visitor: true, member: true, admin: true },
  { action: "Check availability", visitor: false, member: true, admin: true },
  { action: "Request a booking", visitor: false, member: true, admin: true },
  { action: "View and cancel own bookings", visitor: false, member: true, admin: true },
  { action: "Read own notifications", visitor: false, member: true, admin: true },
  { action: "Add, edit and archive resources", visitor: false, member: false, admin: true },
  { action: "See every user's bookings", visitor: false, member: false, admin: true },
  { action: "Approve or reject bookings", visitor: false, member: false, admin: true },
  { action: "View users and usage reports", visitor: false, member: false, admin: true },
];

const PROTECTIONS = [
  {
    icon: Lock,
    title: "Hashed passwords",
    text: "Stored with bcryptjs. The plain password is never saved or sent back.",
    color: "bg-blue-100 text-blue-700",
  },
  {
    icon: EyeOff,
    title: "Same login error",
    text: "A wrong email and a wrong password get the same message.",
    color: "bg-cyan-100 text-cyan-700",
  },
  {
    icon: Timer,
    title: "Tokens expire",
    text: "A login token stops working after a set time (7 days by default).",
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    icon: Archive,
    title: "Safe archive",
    text: "Archiving hides a resource but keeps its booking history.",
    color: "bg-orange-100 text-orange-700",
  },
  {
    icon: UserCheck,
    title: "Approval re-check",
    text: "Overlaps are checked again just before a booking is approved.",
    color: "bg-teal-100 text-teal-700",
  },
];

const IN_PLACE = [
  "Passwords hashed with bcryptjs",
  "Login errors never reveal which emails exist",
  "Role read from the database, never from the request",
  "Admin routes guarded on the server and on the pages",
  "Archive keeps booking history intact",
];

const NOT_YET = [
  "Two-step (two-factor) login",
  "Password reset by email",
  "Activity / audit log",
  "Blocking or editing users from this panel",
  "Perfect protection if two approvals happen at the same instant (no database transactions)",
];

const AdminSecurity = () => {
  const { user } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/admin/users")
      .then((res) => res.json())
      .then((data) => setUsers(data?.users || []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

  // Real details of the token this admin is logged in with.
  const session = useMemo(() => readTokenPayload(getToken()), []);

  const admins = useMemo(() => users.filter((u) => u.role === "admin"), [users]);
  const teachers = users.filter((u) => u.role === "teacher").length;
  const students = users.filter((u) => u.role === "student").length;

  if (loading) return <Loading label="Loading security overview..." />;

  const stats = [
    { label: "Admin accounts", value: admins.length, icon: ShieldCheck, color: "bg-blue-100 text-blue-600" },
    { label: "Teachers", value: teachers, icon: UserCheck, color: "bg-cyan-100 text-cyan-600" },
    { label: "Students", value: students, icon: Users, color: "bg-emerald-100 text-emerald-600" },
    { label: "Your login expires in", value: timeLeft(session?.exp), icon: Clock3, color: "bg-orange-100 text-orange-500" },
  ];

  const Mark = ({ yes }) =>
    yes ? (
      <span className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <Check className="h-4 w-4" />
      </span>
    ) : (
      <span className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <X className="h-4 w-4" />
      </span>
    );

  return (
    <div className="flex flex-col gap-6 font-['Times_New_Roman'] text-slate-900">
      {/* ===== Full-width hero ===== */}
      <section className="relative -mt-8 left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen overflow-hidden py-10">
        <img
          src="/images/welcome-bg.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-white/25" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
                Security &amp; access
              </p>
              <h1 className="mt-1 text-3xl font-bold text-[#08285c] sm:text-4xl">
                Security &amp; Access
              </h1>
              <p className="mt-1 max-w-2xl text-base text-slate-600">
                See who can do what on UniReserve and how admin access is
                protected.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ===== Stat cards ===== */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm"
          >
            <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${s.color}`}>
              <s.icon className="h-7 w-7" />
            </span>
            <div>
              <p className="text-sm text-slate-500">{s.label}</p>
              <p className="text-3xl font-bold text-[#08285c]">{s.value}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ===== Your session + admin accounts ===== */}
      <section className="grid gap-5 lg:grid-cols-3">
        {/* Your session */}
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Your session</h2>
          <p className="text-sm text-slate-500">The login you are using right now</p>

          <div className="mt-5 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-lg font-bold text-white">
              {initials(user?.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate font-bold text-[#08285c]">{user?.name}</p>
              <p className="truncate text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>

          <dl className="mt-5 flex flex-col divide-y divide-slate-100 text-sm">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-500">Role</dt>
              <dd className="rounded-full border border-blue-200 bg-blue-100 px-3 py-0.5 text-xs font-semibold capitalize text-blue-700">
                {user?.role}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-500">Signed in</dt>
              <dd className="font-semibold text-slate-800">{formatDateTime(session?.iat)}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-500">Expires</dt>
              <dd className="font-semibold text-slate-800">{formatDateTime(session?.exp)}</dd>
            </div>
          </dl>

          <p className="mt-4 rounded-xl border border-cyan-100 bg-cyan-50 px-4 py-3 text-sm text-cyan-800">
            Your token carries only your user id. Your role is checked again on
            the server for every request.
          </p>
        </div>

        {/* Admin accounts */}
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Admin accounts</h2>
          <p className="text-sm text-slate-500">
            Everyone who currently has full control of the panel
          </p>

          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200 text-slate-700">
                  <th className="px-4 py-3 font-bold">Name</th>
                  <th className="px-4 py-3 font-bold">Email</th>
                  <th className="px-4 py-3 font-bold">Joined</th>
                </tr>
              </thead>
              <tbody>
                {admins.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-6 text-center text-slate-400">
                      No admin accounts found.
                    </td>
                  </tr>
                ) : (
                  admins.map((a) => (
                    <tr key={a._id} className="border-b border-slate-100 last:border-0">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-500 text-xs font-bold text-white">
                            {initials(a.name)}
                          </span>
                          <span className="font-semibold text-slate-900">
                            {a.name}
                            {a._id === user?._id ? (
                              <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                                You
                              </span>
                            ) : null}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{a.email}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {a.createdAt
                          ? new Date(a.createdAt).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p className="mt-4 flex items-start gap-2 text-sm text-slate-600">
            <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            New admins can only be added on the server with the setup script
            (<span className="font-semibold">npm run create-admin</span>).
          </p>
        </div>
      </section>

      {/* ===== How admin access is protected (step cards) ===== */}
      <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-3">
            <span className="text-sm font-bold uppercase tracking-[0.15em] text-blue-700">
              How admin access is protected
            </span>
            <span className="h-px w-14 bg-cyan-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Five layers between a visitor and the admin panel
          </h2>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-0">
          {STEPS.map((step, index) => (
            <div key={step.number} className="flex flex-1 flex-col lg:flex-row">
              <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <div className="flex items-center gap-3">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white ${step.numberColor}`}>
                    {step.number}
                  </span>
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full ${step.iconColor}`}>
                    <step.icon className="h-5 w-5" />
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{step.text}</p>
              </div>

              {index < STEPS.length - 1 ? (
                <div className="hidden w-5 shrink-0 items-center lg:flex">
                  <span className="w-full border-t-2 border-dashed border-blue-200" />
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {/* ===== Who can do what ===== */}
      <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Who can do what</h2>
        <p className="mb-4 text-sm text-slate-500">
          These rules are enforced by the server, not just hidden in the menu.
        </p>

        <div className="overflow-x-auto rounded-xl border border-slate-100">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-200 text-slate-700">
                <th className="px-5 py-3 font-bold">Action</th>
                <th className="px-5 py-3 text-center font-bold">Visitor</th>
                <th className="px-5 py-3 text-center font-bold">Student / Teacher</th>
                <th className="px-5 py-3 text-center font-bold">Admin</th>
              </tr>
            </thead>
            <tbody>
              {ACCESS_ROWS.map((row) => (
                <tr key={row.action} className="border-b border-slate-100 transition last:border-0 hover:bg-cyan-50/40">
                  <td className="px-5 py-3 font-medium text-slate-800">{row.action}</td>
                  <td className="px-5 py-3"><Mark yes={row.visitor} /></td>
                  <td className="px-5 py-3"><Mark yes={row.member} /></td>
                  <td className="px-5 py-3"><Mark yes={row.admin} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ===== Built-in protections (benefit row with dividers) ===== */}
      <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <div className="mb-2 flex items-center gap-3">
            <span className="text-sm font-bold uppercase tracking-[0.15em] text-blue-700">
              Built-in protections
            </span>
            <span className="h-px w-14 bg-cyan-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Small details that keep the system trustworthy
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-0">
          {PROTECTIONS.map((item, index) => (
            <div
              key={item.title}
              className={`flex flex-col items-start gap-3 lg:px-5 ${
                index > 0 ? "lg:border-l lg:border-slate-200" : "lg:pl-0"
              }`}
            >
              <span className={`flex h-12 w-12 items-center justify-center rounded-full ${item.color}`}>
                <item.icon className="h-6 w-6" />
              </span>
              <h3 className="font-bold text-slate-900">{item.title}</h3>
              <p className="text-sm leading-relaxed text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Transparent panel: in place vs not yet ===== */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-blue-950 to-cyan-900 p-6 shadow-lg sm:p-8">
        <div className="mb-6">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan-300">
            Built on transparency
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            What is protected today, and what this version does not do yet.
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.15em] text-emerald-300">
              In place
            </p>
            <ul className="flex flex-col gap-3">
              {IN_PLACE.map((item) => (
                <li key={item} className="flex items-start gap-3 text-slate-100">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300">
                    <Check className="h-4 w-4" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.15em] text-amber-300">
              Not in this version
            </p>
            <ul className="flex flex-col gap-3">
              {NOT_YET.map((item) => (
                <li key={item} className="flex items-start gap-3 text-slate-300">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400/15 text-amber-300">
                    <Minus className="h-4 w-4" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ===== Bottom CTA ===== */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-100 p-6 shadow-sm">
        <img
          src="/images/welcome-bg.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-white/55" />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <h3 className="text-xl font-bold text-[#08285c]">
                Keep access under control
              </h3>
              <p className="text-slate-600">
                Review who is registered and what is being booked.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/admin/users"
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow transition hover:bg-blue-700"
            >
              View users <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/admin/bookings"
              className="flex items-center gap-2 rounded-xl border border-blue-500 bg-white px-5 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              Manage bookings <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminSecurity;