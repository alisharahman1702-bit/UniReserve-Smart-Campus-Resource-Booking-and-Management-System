import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  Check, X, Search, RotateCcw, CalendarDays,
  ArrowUpDown, Eye, CalendarPlus, CheckCircle2,
  Clock3, XCircle, Flag,
} from "lucide-react";
import { apiFetch } from "../../utils/api";
import Loading from "../../components/ui/Loading";
import EmptyState from "../../components/ui/EmptyState";

const ALL_STATUSES = ["All", "Pending", "Approved", "Rejected", "Cancelled", "Completed"];

// Status badge styling
const statusStyle = (status) => {
  switch (status) {
    case "Approved":
      return {
        cls: "bg-blue-100 text-blue-700 border-blue-200",
        Icon: CheckCircle2,
      };
    case "Pending":
      return {
        cls: "bg-orange-100 text-orange-700 border-orange-200",
        Icon: Clock3,
      };
    case "Rejected":
      return {
        cls: "bg-red-100 text-red-700 border-red-200",
        Icon: XCircle,
      };
    case "Cancelled":
      return {
        cls: "bg-cyan-100 text-cyan-700 border-cyan-200",
        Icon: XCircle,
      };
    case "Completed":
      return {
        cls: "bg-emerald-100 text-emerald-700 border-emerald-200",
        Icon: Flag,
      };
    default:
      return {
        cls: "bg-slate-100 text-slate-600 border-slate-200",
        Icon: Clock3,
      };
  }
};

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [banner, setBanner] = useState({ type: "", text: "" });
  const [rejectId, setRejectId] = useState(null);
  const [rejecting, setRejecting] = useState(false);

  // client-side controls
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("newest");

  const load = () => {
    setLoading(true);

    apiFetch("/bookings/all")
      .then((res) => res.json())
      .then((data) => setBookings(data?.bookings || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const flash = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: "", text: "" }), 4000);
  };

  const approve = (id) => {
    apiFetch(`/bookings/${id}/approve`, { method: "PATCH" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) {
          flash("success", "Booking approved.");
          load();
        } else {
          flash(
            "error",
            data?.message || "Could not approve booking."
          );
        }
      })
      .catch(() => flash("error", "Could not reach the server."));
  };

  const submitReject = (e) => {
    e.preventDefault();

    const reason = e.target.reason.value.trim();

    if (!reason) return;

    setRejecting(true);

    apiFetch(`/bookings/${rejectId}/reject`, {
      method: "PATCH",
      body: JSON.stringify({ reason }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) {
          flash("success", "Booking rejected.");
          setRejectId(null);
          load();
        } else {
          flash(
            "error",
            data?.message || "Could not reject booking."
          );
        }
      })
      .catch(() => flash("error", "Could not reach the server."))
      .finally(() => setRejecting(false));
  };

  const resetFilters = () => {
    setQ("");
    setFilter("All");
    setSort("newest");
  };

  const visible = useMemo(() => {
    const needle = q.toLowerCase();

    let list = bookings.filter((b) => {
      const matchStatus =
        filter === "All" || b.status === filter;

      const matchQ =
        !needle ||
        (b.resource?.name ||
          b.resourceNameSnapshot ||
          "")
          .toLowerCase()
          .includes(needle) ||
        (b.user?.name || "")
          .toLowerCase()
          .includes(needle) ||
        (b.purpose || "")
          .toLowerCase()
          .includes(needle);

      return matchStatus && matchQ;
    });

    list.sort((a, b) => {
      const ta = new Date(
        `${a.date}T${a.startTime}`
      ).getTime();

      const tb = new Date(
        `${b.date}T${b.startTime}`
      ).getTime();

      return sort === "newest" ? tb - ta : ta - tb;
    });

    return list;
  }, [bookings, filter, q, sort]);

  // summary counts
  const counts = useMemo(
    () => ({
      total: bookings.length,
      pending: bookings.filter(
        (b) => b.status === "Pending"
      ).length,
      approved: bookings.filter(
        (b) => b.status === "Approved"
      ).length,
      completed: bookings.filter(
        (b) => b.status === "Completed"
      ).length,
    }),
    [bookings]
  );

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
                Booking management
              </p>

              <h1 className="mt-1 text-3xl font-bold text-[#08285c] sm:text-4xl">
                Manage Bookings
              </h1>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Banner ===== */}
      {banner.text ? (
        <div
          className={`flex items-center gap-3 rounded-xl border px-5 py-3 text-sm font-semibold ${
            banner.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {banner.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0" />
          )}

          {banner.text}
        </div>
      ) : null}

      {/* ===== Filter + search bar ===== */}
      <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">

        {/* status tabs */}
        <div className="flex flex-wrap gap-2">
          {ALL_STATUSES.map((s) => {
            const activeStyle = {
              All: "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow",
              Pending: "bg-orange-500 text-white shadow",
              Approved: "bg-blue-600 text-white shadow",
              Rejected: "bg-red-500 text-white shadow",
              Cancelled: "bg-cyan-500 text-white shadow",
              Completed: "bg-emerald-500 text-white shadow",
            };

            return (
              <button
                key={s}
                type="button"
                onClick={() => setFilter(s)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  filter === s
                    ? activeStyle[s]
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>

        <span className="hidden h-8 w-px bg-slate-200 lg:block" />

        {/* search */}
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-slate-300 px-3">
          <Search className="h-4 w-4 text-slate-400" />

          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by student name, space or purpose..."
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

        {/* reset */}
        <button
          type="button"
          onClick={resetFilters}
          className="flex items-center gap-1 rounded-lg border border-blue-500 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
        >
          <RotateCcw className="h-4 w-4" /> Reset
        </button>
      </section>

      {/* ===== Table ===== */}
      {loading ? (
        <Loading label="Loading bookings..." />
      ) : visible.length === 0 ? (
        <EmptyState
          title="No bookings"
          message="Nothing matches this filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-blue-100 bg-white shadow-sm">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-200">
                <th className="px-5 py-4 font-bold text-slate-700">
                  Date &amp; time
                </th>

                <th className="px-5 py-4 font-bold text-slate-700">
                  Student name
                </th>

                <th className="px-5 py-4 font-bold text-slate-700">
                  Space
                </th>

                <th className="px-5 py-4 font-bold text-slate-700">
                  Purpose
                </th>

                <th className="px-5 py-4 font-bold text-slate-700">
                  Status
                </th>

                <th className="px-5 py-4 text-right font-bold text-slate-700">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {visible.map((b) => {
                const { cls, Icon } = statusStyle(b.status);

                return (
                  <tr
                    key={b._id}
                    className="border-b border-slate-100 transition last:border-0 hover:bg-cyan-50/40"
                  >
                    <td className="px-5 py-4">
                      <p className="font-bold text-[#08285c]">
                        {b.date}
                      </p>

                      <p className="text-xs text-slate-500">
                        {b.startTime} – {b.endTime}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {b.user?.name || "—"}
                      </p>

                      <p className="text-xs text-slate-500">
                        {b.user?.email}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {b.resource?.name ||
                          b.resourceNameSnapshot ||
                          "—"}
                      </p>

                      <p className="text-xs text-slate-500">
                        {b.resource?.location}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {b.purpose || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${cls}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {b.status}
                      </span>
                    </td>

                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/bookings/${b._id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-300 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                        >
                          <Eye className="h-4 w-4" /> View
                        </Link>

                        {b.status === "Pending" ? (
                          <>
                            <button
                              type="button"
                              onClick={() => approve(b._id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
                            >
                              <Check className="h-4 w-4" /> Approve
                            </button>

                            <button
                              type="button"
                              onClick={() => setRejectId(b._id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                            >
                              <X className="h-4 w-4" /> Reject
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ===== Bottom CTA ===== */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-sky-50 to-cyan-50 p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-700">
            <CalendarPlus className="h-6 w-6" />
          </span>

          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Keep campus bookings organized
            </h3>

            <p className="text-slate-600">
              A smarter way to manage spaces for a more connected campus.
            </p>
          </div>
        </div>

        <Link
          to="/resources"
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow transition hover:bg-blue-700"
        >
          <CalendarDays className="h-5 w-5" /> View resources
        </Link>
      </section>

      {/* ===== Reject modal ===== */}
      {rejectId ? (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <h3 className="text-xl font-bold text-slate-900">
              Reject booking
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Please give a reason. The requester will see this.
            </p>

            <form
              onSubmit={submitReject}
              className="mt-4 flex flex-col gap-3"
            >
              <textarea
                name="reason"
                rows={3}
                required
                className="textarea textarea-bordered w-full border-slate-300 bg-white text-slate-900 focus:border-red-400"
                placeholder="e.g. Room already reserved for an exam"
              />

              <div className="modal-action">
                <button
                  type="button"
                  onClick={() => setRejectId(null)}
                  className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={rejecting}
                  className="rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                >
                  {rejecting ? "Rejecting..." : "Confirm reject"}
                </button>
              </div>
            </form>
          </div>
        </dialog>
      ) : null}
    </div>
  );
};

export default AdminBookings;
