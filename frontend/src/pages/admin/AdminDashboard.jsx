import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  Users,
  Database,
  CalendarDays,
  Clock3,
  Settings,
  Boxes,
  ArrowRight,
} from "lucide-react";
import { apiFetch } from "../../utils/api";
import { useAuth } from "../../context/AuthContext";
import Loading from "../../components/ui/Loading";

// Colour used for each booking status in the donut + legend.
const STATUS_COLOR = {
  Approved: "#2563eb", // blue
  Pending: "#f97316", // orange
  Completed: "#10b981", // emerald
  Cancelled: "#06b6d4", // cyan
  Rejected: "#ef4444", // red
};

const STATUS_ORDER = ["Approved", "Pending", "Completed", "Cancelled", "Rejected"];

const RESOURCE_CHART_COLORS = [
  ["#2563eb", "#0ea5e9"], ["#06b6d4", "#22d3ee"],
  ["#10b981", "#34d399"], ["#7c3aed", "#a855f7"],
  ["#f59e0b", "#fb923c"], ["#ec4899", "#f472b6"],
  ["#0d9488", "#2dd4bf"],
];

const AdminDashboard = () => {
  const { user } = useAuth();

  const [totals, setTotals] = useState(null);
  const [byStatus, setByStatus] = useState({});
  const [perResource, setPerResource] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Pull both the totals and the usage report (for the charts) together.
    Promise.all([
      apiFetch("/admin/dashboard").then((res) => res.json()),
      apiFetch("/admin/report").then((res) => res.json()),
    ])
      .then(([dash, report]) => {
        setTotals(dash?.totals || null);
        setByStatus(report?.byStatus || {});
        setPerResource(report?.perResource || []);
      })
      .catch(() => {
        setTotals(null);
        setByStatus({});
        setPerResource([]);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading label="Loading dashboard..." />;

  // ---- Stat cards (real data) ----
  const cards = [
    {
      label: "Total Users",
      value: totals?.totalUsers ?? 0,
      caption: "All registered users",
      icon: Users,
      color: "bg-blue-500",
    },
    {
      label: "Total Resources",
      value: totals?.totalResources ?? 0,
      caption: "Across all categories",
      icon: Database,
      color: "bg-emerald-500",
    },
    {
      label: "Total Bookings",
      value: totals?.totalBookings ?? 0,
      caption: "All time",
      icon: CalendarDays,
      color: "bg-sky-500",
    },
    {
      label: "Pending Approvals",
      value: totals?.pendingBookings ?? 0,
      caption: "Awaiting review",
      icon: Clock3,
      color: "bg-orange-500",
    },
  ];

  // ---- Booking status donut (real data) ----
  const statusEntries = STATUS_ORDER.map((name) => ({
    name,
    count: byStatus[name] || 0,
    color: STATUS_COLOR[name] || "#94a3b8",
  }));
  const statusTotal = statusEntries.reduce((sum, s) => sum + s.count, 0);

  // Build the conic-gradient string for the donut ring.
  let acc = 0;
  const slices = statusEntries.map((s) => {
    const start = statusTotal ? (acc / statusTotal) * 100 : 0;
    acc += s.count;
    const end = statusTotal ? (acc / statusTotal) * 100 : 0;
    return `${s.color} ${start}% ${end}%`;
  });
  const donutStyle = {
    background:
      slices.length > 0
        ? `conic-gradient(${slices.join(", ")})`
        : "conic-gradient(#e2e8f0 0% 100%)",
  };

  // ---- Bookings per resource (real data) for the bar panel ----
  const busiest = perResource.length
    ? Math.max(...perResource.map((row) => row.count))
    : 0;

  // ---- Management tool cards ----
  const tools = [
    {
      title: "User Management",
      text: "View all registered users",
      to: "/admin/users",
      cta: "Manage Users",
      icon: Users,
      color: "bg-blue-500",
    },
    {
      title: "Resource Management",
      text: "Manage rooms, facilities and equipment",
      to: "/admin/resources",
      cta: "Manage Resources",
      icon: Boxes,
      color: "bg-emerald-500",
    },
    {
      title: "Booking Management",
      text: "View and manage all bookings",
      to: "/admin/bookings",
      cta: "Manage Bookings",
      icon: CalendarDays,
      color: "bg-sky-500",
    },
    {
      title: "Usage Report",
      text: "See usage statistics and reports",
      to: "/admin/report",
      cta: "Open Report",
      icon: Settings,
      color: "bg-orange-500",
    },
  ];

  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex flex-col gap-6 text-slate-900">
      {/* ===== Top area: wave background ONLY around the welcome banner ===== */}
      <div className="relative -mx-4 -mt-8 p-6 sm:-mx-6 sm:p-8">
        {/* Wave background image behind (and around) the welcome banner only */}
        <div
          className="absolute inset-0 -z-10 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/welcome-bg.png')" }}
        />

        <div className="flex flex-col gap-6">
          {/* ===== Welcome banner ===== */}
          <section className="relative overflow-hidden rounded-2xl border border-blue-100 p-6 shadow-md sm:p-8">
            {/* Banner's own wave image */}
            <img
              src="/images/welcome-bg.png"
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            {/* Soft white wash so the text stays readable on top */}
            <div className="absolute inset-0 bg-white/40" />

            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md">
                  <Users className="h-7 w-7" />
                </span>
                <div>
                  <h1 className="text-2xl font-bold text-blue-900 sm:text-3xl">
                    Welcome back, {user?.name || "Admin"}!
                  </h1>
                  <p className="text-slate-600">
                    Here&apos;s what&apos;s happening across UniReserve today.
                  </p>
                  <p className="mt-1 text-sm font-semibold text-blue-700">
                    {todayLabel}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ===== Stat cards ===== */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-start gap-4">
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-xl text-white shadow ${c.color}`}
              >
                <c.icon className="h-6 w-6" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  {c.label}
                </p>
                <p className="text-3xl font-bold text-slate-900">{c.value}</p>
                <p className="text-xs text-slate-400">{c.caption}</p>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* ===== Charts row ===== */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Bookings per resource (bars) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Resource activity
              </h2>
            </div>
            <Link
              to="/admin/report"
              className="flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-cyan-700"
            >
              View report <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <p className="mb-4 text-sm text-slate-500">Bookings per resource</p>

          {perResource.length === 0 ? (
            <p className="py-10 text-center text-slate-400">No bookings yet.</p>
          ) : (
            <div className="relative mt-6">
              <div className="pointer-events-none absolute inset-x-0 top-0 flex h-52 flex-col justify-between">
                {[4, 3, 2, 1, 0].map((line) => (
                  <div key={line} className="border-t border-dashed border-slate-200" />
                ))}
              </div>
              <div className="relative grid h-60 grid-cols-7 items-end gap-2 border-b border-l border-slate-300 px-2 sm:gap-3">
                {perResource.slice(0, 7).map((row, index) => {
                  const [from, to] = RESOURCE_CHART_COLORS[index % RESOURCE_CHART_COLORS.length];
                  const height = busiest ? Math.max(24, (row.count / busiest) * 82) : 0;
                  return (
                    <div key={row.resource} className="flex h-full min-w-0 flex-col justify-end text-center">
                      <span className="mb-2 text-sm font-bold text-slate-800">{row.count}</span>
                      <div
                        className="mx-auto w-full max-w-14 rounded-t-xl shadow-sm transition duration-500 hover:-translate-y-1 hover:brightness-105"
                        style={{ height: `${height}%`, background: `linear-gradient(180deg, ${to}, ${from})` }}
                      />
                      <span className="mt-2 block h-10 truncate text-[10px] font-semibold text-slate-600 sm:text-xs" title={row.resource}>
                        {row.resource}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2">
                {perResource.slice(0, 7).map((row, index) => {
                  const [color] = RESOURCE_CHART_COLORS[index % RESOURCE_CHART_COLORS.length];
                  return (
                    <span key={row.resource} className="flex items-center gap-1.5 text-xs text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                      {row.resource}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Booking status donut */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock3 className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Booking status
              </h2>
            </div>
            <Link
              to="/admin/bookings"
              className="flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-cyan-700"
            >
              View details <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {statusTotal === 0 ? (
            <p className="py-10 text-center text-slate-400">No bookings yet.</p>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-8 py-3">
              {/* Donut */}
              <div className="relative h-48 w-48 shrink-0 rounded-full p-1 shadow-[0_12px_30px_rgba(37,99,235,0.16)]">
                <div className="h-full w-full rounded-full" style={donutStyle} />
                {/* white hole */}
                <div className="absolute inset-0 m-auto flex h-28 w-28 flex-col items-center justify-center rounded-full border border-blue-50 bg-white shadow-inner">
                  <span className="text-3xl font-bold text-[#08285c]">
                    {statusTotal}
                  </span>
                  <span className="text-xs text-slate-500">
                    Total bookings
                  </span>
                </div>
              </div>

              {/* Legend */}
              <div className="flex min-w-[220px] flex-col gap-4">
                {statusEntries.map((s) => {
                  const pct = statusTotal
                    ? Math.round((s.count / statusTotal) * 100)
                    : 0;
                  return (
                    <div key={s.name} className="text-sm">
                      <div className="mb-1.5 flex items-center gap-3">
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: s.color }} />
                        <span className="flex-1 font-semibold text-slate-700">{s.name}</span>
                        <span className="font-bold text-slate-900">{s.count}</span>
                        <span className="w-10 text-right text-slate-500">{pct}%</span>
                      </div>
                      <div className="ml-6 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: s.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===== Management tools ===== */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <Boxes className="h-5 w-5 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">Management tools</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((t) => (
            <div
              key={t.title}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:-translate-y-1 hover:shadow-md"
            >
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-xl text-white shadow ${t.color}`}
              >
                <t.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-bold text-slate-900">{t.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{t.text}</p>
              <Link
                to={t.to}
                className="mt-3 flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-cyan-700"
              >
                {t.cta} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
