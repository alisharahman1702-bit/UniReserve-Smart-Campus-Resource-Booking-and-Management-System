import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  Bell,
  CheckCheck,
  FileText,
  Mail,
  CalendarDays,
  AlertTriangle,
  Search,
  ArrowUpDown,
  CheckCircle2,
  Clock3,
  CalendarPlus,
  ArrowRight,
} from "lucide-react";
import { apiFetch } from "../utils/api";
import Loading from "../components/ui/Loading";
import EmptyState from "../components/ui/EmptyState";

// Work out a status label + colour from the notification text.
const badgeFor = (message = "") => {
  const m = message.toLowerCase();
  if (m.includes("approv"))
    return {
      label: "APPROVED",
      cls: "bg-emerald-100 text-emerald-700",
    };
  if (m.includes("reject"))
    return {
      label: "REJECTED",
      cls: "bg-red-100 text-red-700",
    };
  if (m.includes("cancel"))
    return {
      label: "CANCELLED",
      cls: "bg-slate-200 text-slate-700",
    };
  if (m.includes("pending") || m.includes("submitted"))
    return {
      label: "PENDING",
      cls: "bg-orange-100 text-orange-700",
    };
  return {
    label: "UPDATE",
    cls: "bg-blue-100 text-blue-700",
  };
};

// Simple relative time ("A few minutes ago"), falling back to a date.
const timeAgo = (dateStr) => {
  if (!dateStr) return "";
  const then = new Date(dateStr).getTime();
  const mins = Math.floor((Date.now() - then) / 60000);

  if (mins < 1) return "Just now";
  if (mins < 5) return "A few minutes ago";
  if (mins < 60) return `${mins} minutes ago`;

  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? "" : "s"} ago`;

  return new Date(dateStr).toLocaleString();
};

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  // client-side controls
  const [tab, setTab] = useState("all"); // all | unread | bookings | system
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("newest");

  const load = () => {
    apiFetch("/notifications")
      .then((res) => res.json())
      .then((data) => {
        setNotifications(data?.notifications || []);
        setUnread(data?.unread || 0);
      })
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const markOne = (id) => {
    apiFetch(`/notifications/${id}/read`, { method: "PATCH" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) {
          setNotifications((prev) =>
            prev.map((n) =>
              n._id === id ? { ...n, isRead: true } : n
            )
          );
          setUnread((u) => Math.max(0, u - 1));
        }
      })
      .catch(() => {});
  };

  const markAll = () => {
    apiFetch("/notifications/read-all", { method: "PATCH" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) {
          setNotifications((prev) =>
            prev.map((n) => ({ ...n, isRead: true }))
          );
          setUnread(0);
        }
      })
      .catch(() => {});
  };

  // Apply tab + search + sort (all client-side).
  const visible = useMemo(() => {
    let list = [...notifications];

    if (tab === "unread") {
      list = list.filter((n) => !n.isRead);
    } else if (tab === "system") {
      list = [];
    }
    // "all" and "bookings" show everything (every notification is booking-related)

    if (q.trim()) {
      const needle = q.toLowerCase();
      list = list.filter((n) =>
        (n.message || "").toLowerCase().includes(needle)
      );
    }

    list.sort((a, b) => {
      const ta = new Date(a.createdAt || 0).getTime();
      const tb = new Date(b.createdAt || 0).getTime();

      return sort === "newest" ? tb - ta : ta - tb;
    });

    return list;
  }, [notifications, tab, q, sort]);

  const total = notifications.length;

  const stats = [
    {
      label: "All notifications",
      value: total,
      icon: FileText,
      color: "bg-blue-100 text-blue-600",
    },
    {
      label: "Unread",
      value: unread,
      icon: Mail,
      color: "bg-blue-100 text-blue-600",
    },
    {
      label: "Booking updates",
      value: total,
      icon: CalendarDays,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      label: "System alerts",
      value: 0,
      icon: AlertTriangle,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  const tabs = [
    { id: "all", label: "All" },
    { id: "unread", label: "Unread" },
    { id: "bookings", label: "Bookings" },
    { id: "system", label: "System" },
  ];

  if (loading) return <Loading label="Loading notifications..." />;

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
            <div className="flex items-start gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 shadow-sm">
                <Bell className="h-7 w-7" />
              </span>

              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.28em] text-blue-700">
                  Stay updated
                </p>

                <h1 className="text-4xl font-bold text-[#16324F] sm:text-5xl">
                  Notifications
                </h1>

                <p className="mt-2 max-w-2xl text-base text-slate-600 sm:text-lg">
                  Booking updates, approvals and important account activity in
                  one place.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Stat cards ===== */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-full ${s.color}`}
            >
              <s.icon className="h-6 w-6" />
            </span>

            <div>
              <p className="text-sm text-slate-500">{s.label}</p>
              <p className="text-2xl font-bold text-slate-900">{s.value}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ===== Filter bar ===== */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center">
        {/* tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                tab === t.id
                  ? "bg-blue-600 text-white shadow"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <span className="hidden h-8 w-px bg-slate-200 lg:block" />

        {/* search */}
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-slate-300 px-3">
          <Search className="h-4 w-4 text-slate-400" />

          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search notifications..."
            className="h-10 w-full bg-transparent text-sm text-slate-700 outline-none"
          />
        </div>

        {/* sort */}
        <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2">
          <ArrowUpDown className="h-4 w-4 text-slate-500" />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-transparent text-sm font-semibold text-slate-700 outline-none"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        {/* mark all */}
        <button
          type="button"
          onClick={markAll}
          disabled={unread === 0}
          className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCheck className="h-4 w-4" />
          Mark all as read
        </button>
      </section>

      {/* ===== List ===== */}
      {visible.length === 0 ? (
        <EmptyState
          title="No notifications"
          message="Updates about your bookings will appear here."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map((n) => {
            const badge = badgeFor(n.message);
            const isApproved = badge.label === "APPROVED";

            return (
              <div
                key={n._id}
                className={`relative overflow-hidden rounded-2xl border p-5 shadow-sm ${
                  n.isRead
                    ? "border-slate-200 bg-white"
                    : "border-blue-200 bg-blue-50/60"
                }`}
              >
                {/* left accent bar for unread */}
                {!n.isRead ? (
                  <span className="absolute inset-y-0 left-0 w-1.5 bg-blue-600" />
                ) : null}

                <div className="flex flex-wrap items-start justify-between gap-4 pl-2">
                  <div className="flex items-start gap-4">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                        isApproved
                          ? "bg-blue-600 text-white"
                          : "bg-orange-100 text-orange-600"
                      }`}
                    >
                      {isApproved ? (
                        <CheckCircle2 className="h-6 w-6" />
                      ) : (
                        <Clock3 className="h-6 w-6" />
                      )}
                    </span>

                    <div>
                      <span
                        className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold ${badge.cls}`}
                      >
                        {badge.label}
                      </span>

                      <p className="mt-1 text-lg font-bold text-slate-900">
                        {n.message}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className="text-sm text-slate-400">
                      {timeAgo(n.createdAt)}
                    </span>

                    <div className="flex items-center gap-2">
                      {n.booking ? (
                        <Link
                          to={`/bookings/${
                            typeof n.booking === "object"
                              ? n.booking._id
                              : n.booking
                          }`}
                          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                          View booking
                        </Link>
                      ) : null}

                      {!n.isRead ? (
                        <button
                          onClick={() => markOne(n._id)}
                          className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-900"
                        >
                          Mark read
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ===== Bottom CTA ===== */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-100 bg-gradient-to-r from-blue-50 via-sky-50 to-cyan-50 p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-700">
            <CalendarPlus className="h-6 w-6" />
          </span>

          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Ready to reserve another space?
            </h3>

            <p className="text-slate-600">
              Explore our resources and find the perfect space for your next
              event.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/resources"
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Browse resources
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            to="/availability"
            className="flex items-center gap-2 rounded-lg border border-blue-500 bg-white px-5 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            <CalendarDays className="h-4 w-4" />
            Check availability
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Notifications;