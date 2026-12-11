import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  CalendarDays, CheckCircle2, Building2,
  TrendingUp, ArrowRight, BarChart3, Info,
} from "lucide-react";
import { apiFetch } from "../../utils/api";
import Loading from "../../components/ui/Loading";
import EmptyState from "../../components/ui/EmptyState";

// Colour for each status in the donut + legend
const STATUS_COLOR = {
  Approved:  "#2563eb", // blue
  Pending:   "#f97316", // orange
  Completed: "#10b981", // emerald
  Cancelled: "#06b6d4", // cyan
  Rejected:  "#ef4444", // red
};

const STATUS_ORDER = ["Approved", "Pending", "Completed", "Cancelled", "Rejected"];

const RESOURCE_BAR_COLORS = [
  ["#2563eb", "#0ea5e9"], ["#06b6d4", "#22d3ee"],
  ["#10b981", "#34d399"], ["#7c3aed", "#a855f7"],
  ["#f59e0b", "#fb923c"], ["#ec4899", "#f472b6"],
  ["#0d9488", "#2dd4bf"],
];

const UsageReport = () => {
  const [byStatus, setByStatus] = useState({});
  const [perResource, setPerResource] = useState([]);
  const [totals, setTotals] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/admin/report").then((r) => r.json()),
      apiFetch("/admin/dashboard").then((r) => r.json()),
    ])
      .then(([report, dash]) => {
        setByStatus(report?.byStatus || {});
        setPerResource(report?.perResource || []);
        setTotals(dash?.totals || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statusEntries = useMemo(
    () =>
      STATUS_ORDER.map((name) => ({
        name,
        count: byStatus[name] || 0,
        color: STATUS_COLOR[name] || "#94a3b8",
      })),
    [byStatus]
  );

  const totalBookings = useMemo(
    () => statusEntries.reduce((s, e) => s + e.count, 0),
    [statusEntries]
  );

  const approvedCount = byStatus["Approved"] || 0;

  const approvalRate = totalBookings
    ? Math.round((approvedCount / totalBookings) * 100)
    : 0;

  const busiest = perResource.length
    ? Math.max(...perResource.map((row) => row.count))
    : 0;

  // Build conic-gradient for the donut
  let acc = 0;

  const slices = statusEntries.map((s) => {
    const start = totalBookings
      ? (acc / totalBookings) * 100
      : 0;

    acc += s.count;

    const end = totalBookings
      ? (acc / totalBookings) * 100
      : 0;

    return `${s.color} ${start}% ${end}%`;
  });

  const donutStyle = {
    background: slices.length
      ? `conic-gradient(${slices.join(", ")})`
      : "conic-gradient(#e2e8f0 0% 100%)",
  };

  if (loading) return <Loading label="Loading report..." />;

  const statCards = [
    {
      label: "Total bookings",
      value: totalBookings,
      icon: CalendarDays,
      color: "bg-blue-100 text-blue-600",
    },
    {
      label: "Approved",
      value: approvedCount,
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      label: "Active resources",
      value: totals?.totalResources ?? perResource.length,
      icon: Building2,
      color: "bg-cyan-100 text-cyan-600",
    },
    {
      label: "Approval rate",
      value: `${approvalRate}%`,
      icon: TrendingUp,
      color: "bg-orange-100 text-orange-500",
    },
  ];

  return (
    <div className="flex flex-col gap-5 font-['Times_New_Roman'] text-slate-900">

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
                Reports &amp; insights
              </p>

              <h1 className="mt-1 text-3xl font-bold text-[#08285c] sm:text-4xl">
                Basic Usage Report
              </h1>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Stat cards ===== */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((c) => (
          <div
            key={c.label}
            className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm"
          >
            <span
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${c.color}`}
            >
              <c.icon className="h-7 w-7" />
            </span>

            <div>
              <p className="text-sm text-slate-500">{c.label}</p>

              <p className="text-3xl font-bold text-[#08285c]">
                {c.value}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* ===== Charts row ===== */}
      <section className="grid gap-5 lg:grid-cols-2">

        {/* Bookings by status (donut) */}
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Bookings by status
          </h2>

          <p className="text-sm text-slate-500">
            Current booking distribution
          </p>

          {totalBookings === 0 ? (
            <EmptyState title="No bookings yet" />
          ) : (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-8">

              {/* donut */}
              <div className="relative h-48 w-48 shrink-0">
                <div
                  className="h-48 w-48 rounded-full"
                  style={donutStyle}
                />

                {/* white hole */}
                <div className="absolute inset-0 m-auto flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white shadow-inner">
                  <span className="text-3xl font-bold text-slate-900">
                    {totalBookings}
                  </span>

                  <span className="text-xs text-slate-500">
                    Bookings
                  </span>

                  <span className="mt-0.5 text-sm font-semibold text-emerald-600">
                    {approvalRate}%
                  </span>
                </div>
              </div>

              {/* legend */}
              <div className="flex flex-col gap-3">
                {statusEntries.map((s) => {
                  const pct = totalBookings ? Math.round((s.count / totalBookings) * 100) : 0;
                  return (
                    <div key={s.name} className="min-w-[220px]">
                      <div className="mb-1.5 flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: s.color }} />
                        <span className="flex-1 text-sm font-semibold text-slate-700">{s.name}</span>
                        <span className="text-sm font-bold text-slate-900">{s.count}</span>
                        <span className="w-10 text-right text-sm text-slate-500">{pct}%</span>
                      </div>
                      <div className="ml-5 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: s.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Report summary */}
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Report summary
          </h2>

          <div className="mt-4 flex flex-col divide-y divide-slate-100">
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3 text-slate-700">
                <Building2 className="h-5 w-5 text-blue-600" />

                <span className="font-medium">
                  Most used resource
                </span>
              </div>

              <span className="font-bold text-[#08285c]">
                {perResource[0]?.resource || "—"}
              </span>
            </div>

            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3 text-slate-700">
                <Building2 className="h-5 w-5 text-blue-600" />

                <span className="font-medium">
                  Total resources booked
                </span>
              </div>

              <span className="font-bold text-[#08285c]">
                {perResource.length}
              </span>
            </div>

            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3 text-slate-700">
                <CalendarDays className="h-5 w-5 text-blue-600" />

                <span className="font-medium">
                  Bookings recorded
                </span>
              </div>

              <span className="font-bold text-[#08285c]">
                {totalBookings}
              </span>
            </div>
          </div>

          {/* insight note */}
          {approvalRate === 100 && totalBookings > 0 ? (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              <Info className="h-4 w-4 shrink-0" />
              All recorded bookings are approved.
            </div>
          ) : approvalRate === 0 && totalBookings > 0 ? (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-orange-100 bg-orange-50 px-4 py-3 text-sm text-orange-700">
              <Info className="h-4 w-4 shrink-0" />
              No bookings approved yet.
            </div>
          ) : null}
        </div>
      </section>

      {/* ===== Bookings per resource (bars) ===== */}
      <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">
          Bookings per resource
        </h2>

        <p className="mb-5 text-sm text-slate-500">
          Compare resource demand at a glance
        </p>

        {perResource.length === 0 ? (
          <EmptyState title="No resource usage yet" />
        ) : (
          <div className="flex flex-col gap-4">
            {perResource.map((row, index) => {
              const pct = busiest
                ? Math.round((row.count / busiest) * 100)
                : 0;
              const [from, to] = RESOURCE_BAR_COLORS[index % RESOURCE_BAR_COLORS.length];

              return (
                <div
                  key={row.resource}
                  className="flex items-center gap-4"
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow-sm"
                    style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
                  >
                    <Building2 className="h-5 w-5" />
                  </span>

                  <span className="w-44 shrink-0 truncate text-sm font-semibold text-slate-800">
                    {row.resource}
                  </span>

                  <div className="flex flex-1 items-center gap-3">
                    <div className="h-4 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-4 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${from}, ${to})` }}
                      />
                    </div>

                    <span className="w-20 text-right text-sm text-slate-500">
                      {row.count} booking
                      {row.count === 1 ? "" : "s"}
                    </span>

                    <span className="w-12 text-right text-sm font-bold" style={{ color: from }}>
                      {pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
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
              <BarChart3 className="h-6 w-6" />
            </span>

            <div>
              <h3 className="text-xl font-bold text-[#08285c]">
                Turn usage data into better decisions
              </h3>

              <p className="text-slate-600">
                Use booking insights to plan spaces, schedules and future resources.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/admin/resources"
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow transition hover:bg-blue-700"
            >
              Manage resources
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/admin/bookings"
              className="flex items-center gap-2 rounded-xl border border-blue-500 bg-white px-5 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              Manage bookings
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default UsageReport;
