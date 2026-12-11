import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  ArrowDownUp,
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Compass,
  Flag,
  MapPin,
  Search,
  Users,
  X,
} from "lucide-react";

import { apiFetch } from "../utils/api";
import Loading from "../components/ui/Loading";
import EmptyState from "../components/ui/EmptyState";
import StatusBadge from "../components/ui/StatusBadge";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeFilter, setActiveFilter] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  useEffect(() => {
    apiFetch("/bookings/mine")
      .then((res) => res.json())
      .then((data) => setBookings(data?.bookings || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  // Status comparison works for Pending, pending, APPROVED, etc.
  const normalizeStatus = (status) =>
    String(status || "").trim().toLowerCase();

  const statusCounts = useMemo(() => {
    return {
      total: bookings.length,

      pending: bookings.filter(
        (booking) => normalizeStatus(booking.status) === "pending",
      ).length,

      approved: bookings.filter(
        (booking) => normalizeStatus(booking.status) === "approved",
      ).length,

      completed: bookings.filter(
        (booking) => normalizeStatus(booking.status) === "completed",
      ).length,
    };
  }, [bookings]);

  const visibleBookings = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    const filteredBookings = bookings.filter((booking) => {
      const status = normalizeStatus(booking.status);

      const resourceName = String(
        booking.resource?.name ||
          booking.resourceNameSnapshot ||
          "",
      ).toLowerCase();

      const category = String(
        booking.resource?.category ||
          booking.categorySnapshot ||
          "",
      ).toLowerCase();

      const location = String(
        booking.resource?.location ||
          booking.locationSnapshot ||
          "",
      ).toLowerCase();

      const matchesStatus =
        activeFilter === "All" ||
        status === activeFilter.toLowerCase();

      const matchesSearch =
        !query ||
        resourceName.includes(query) ||
        category.includes(query) ||
        location.includes(query) ||
        String(booking.date || "").includes(query);

      return matchesStatus && matchesSearch;
    });

    return [...filteredBookings].sort((firstBooking, secondBooking) => {
      const firstDate = new Date(firstBooking.date).getTime();
      const secondDate = new Date(secondBooking.date).getTime();

      if (sortOrder === "oldest") {
        return firstDate - secondDate;
      }

      return secondDate - firstDate;
    });
  }, [bookings, activeFilter, searchText, sortOrder]);

  const summaryCards = [
    {
      title: "Total Bookings",
      value: statusCounts.total,
      description: "All time bookings",
      icon: CalendarDays,
      iconClass: "bg-blue-50 text-blue-600",
      valueClass: "text-blue-700",
    },
    {
      title: "Pending",
      value: statusCounts.pending,
      description: "Awaiting approval",
      icon: Clock3,
      iconClass: "bg-orange-50 text-orange-500",
      valueClass: "text-orange-500",
    },
    {
      title: "Approved",
      value: statusCounts.approved,
      description: "Confirmed bookings",
      icon: CheckCircle2,
      iconClass: "bg-emerald-50 text-emerald-500",
      valueClass: "text-emerald-600",
    },
    {
      title: "Completed",
      value: statusCounts.completed,
      description: "Past bookings",
      icon: Flag,
      iconClass: "bg-cyan-50 text-cyan-500",
      valueClass: "text-cyan-600",
    },
  ];

  const filters = [
    {
      label: "All",
      displayLabel: "All bookings",
      icon: CalendarCheck,
    },
    {
      label: "Pending",
      displayLabel: "Pending",
      icon: Clock3,
    },
    {
      label: "Approved",
      displayLabel: "Approved",
      icon: Check,
    },
    {
      label: "Completed",
      displayLabel: "Completed",
      icon: Flag,
    },
    {
      label: "Rejected",
      displayLabel: "Rejected",
      icon: X,
    },
  ];

  if (loading) {
    return <Loading label="Loading your bookings..." />;
  }

  return (
    <div className="font-['Times_New_Roman'] text-slate-900">
      {/* Hero section */}
      <section className="relative mb-5 overflow-hidden rounded-3xl border border-cyan-100 bg-gradient-to-r from-blue-50 via-white to-cyan-50 px-5 py-8 shadow-sm sm:px-8 lg:px-12">
        {/* Decorative background waves */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -bottom-20 left-[-8%] h-44 w-[70%] rotate-6 rounded-[50%] bg-blue-100/45" />

          <div className="absolute -bottom-28 left-[30%] h-52 w-[80%] -rotate-6 rounded-[50%] bg-cyan-100/40" />

          <div className="absolute -right-28 -top-24 h-64 w-64 rounded-full bg-blue-100/50 blur-3xl" />
        </div>

        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-5">
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-blue-100 bg-white/80 text-blue-600 shadow-sm backdrop-blur">
              <CalendarDays className="h-10 w-10" />
            </span>

            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.32em] text-blue-700">
                Your campus schedule
              </p>

              <h1 className="text-4xl font-bold leading-none text-blue-950 sm:text-5xl">
                My Bookings
              </h1>
            </div>
          </div>
        </div>
      </section>

      {/* Summary cards */}
      <section className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const CardIcon = card.icon;

          return (
            <article
              key={card.title}
              className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <span
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${card.iconClass}`}
                >
                  <CardIcon className="h-7 w-7" />
                </span>

                <div>
                  <p className="font-bold text-blue-950">{card.title}</p>

                  <p
                    className={`mt-0.5 text-3xl font-bold ${card.valueClass}`}
                  >
                    {card.value}
                  </p>

                  <p className="text-sm text-slate-500">
                    {card.description}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Filter and search toolbar */}
      <section className="mb-5 rounded-2xl border border-blue-100 bg-white p-3 shadow-sm">
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
          {/* Status filters */}
          <div className="flex flex-wrap items-center gap-2">
            {filters.map((filter) => {
              const FilterIcon = filter.icon;
              const isActive = activeFilter === filter.label;

              return (
                <button
                  key={filter.label}
                  type="button"
                  onClick={() => setActiveFilter(filter.label)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-300 ${
                    isActive
                      ? "bg-blue-100 text-blue-700 shadow-sm"
                      : "text-slate-600 hover:bg-cyan-50 hover:text-blue-700"
                  }`}
                >
                  <FilterIcon className="h-4 w-4" />
                  {filter.displayLabel}
                </button>
              );
            })}
          </div>

          {/* Search and sort */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-blue-500" />

              <input
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search bookings..."
                className="h-11 w-full rounded-xl border border-blue-100 bg-white pl-12 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 sm:w-72"
              />
            </label>

            <label className="relative block">
              <ArrowDownUp className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-blue-500" />

              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-blue-100 bg-white pl-12 pr-10 text-sm font-semibold text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100 sm:w-48"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>

              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-500">
                ▼
              </span>
            </label>
          </div>
        </div>
      </section>

      {/* Booking table */}
      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
          <EmptyState
            title="No bookings yet"
            message="Browse resources and submit your first booking request."
          />

          <div className="mt-4 flex justify-center">
            <Link
              to="/resources"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 px-5 py-3 font-semibold text-white shadow-md shadow-cyan-100 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              Browse resources
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : visibleBookings.length === 0 ? (
        <div className="rounded-2xl border border-blue-100 bg-white px-6 py-14 text-center shadow-sm">
          <Search className="mx-auto h-10 w-10 text-blue-300" />

          <h2 className="mt-4 text-xl font-bold text-blue-950">
            No matching bookings
          </h2>

          <p className="mt-2 text-slate-500">
            Try changing the status filter or search text.
          </p>

          <button
            type="button"
            onClick={() => {
              setActiveFilter("All");
              setSearchText("");
            }}
            className="mt-5 rounded-xl bg-blue-50 px-5 py-2.5 font-semibold text-blue-700 transition hover:bg-blue-100"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left">
              <thead className="bg-gradient-to-r from-blue-50 to-cyan-50/60">
                <tr className="border-b border-blue-100 text-sm font-bold text-blue-950">
                  <th className="px-5 py-4">Resource</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Time</th>
                  <th className="px-5 py-4">Participants</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {visibleBookings.map((booking) => {
                  const resourceName =
                    booking.resource?.name ||
                    booking.resourceNameSnapshot ||
                    "Campus resource";

                  const category =
                    booking.resource?.category ||
                    booking.categorySnapshot ||
                    "Resource";

                  const location =
                    booking.resource?.location ||
                    booking.locationSnapshot ||
                    "";

                  return (
                    <tr
                      key={booking._id}
                      className="border-b border-blue-50 transition duration-300 last:border-0 hover:bg-blue-50/40"
                    >
                      <td className="px-5 py-5">
                        <div className="font-bold text-blue-950">
                          {resourceName}
                        </div>

                        <div className="mt-0.5 text-sm text-blue-600">
                          {category}
                        </div>

                        {location ? (
                          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                            <MapPin className="h-4 w-4 shrink-0 text-blue-500" />
                            <span>{location}</span>
                          </div>
                        ) : null}
                      </td>

                      <td className="px-5 py-5">
                        <span className="inline-flex items-center gap-2 whitespace-nowrap font-medium text-slate-700">
                          <CalendarDays className="h-5 w-5 text-blue-500" />
                          {booking.date}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        <span className="inline-flex items-center gap-2 whitespace-nowrap font-medium text-slate-700">
                          <Clock3 className="h-5 w-5 text-blue-500" />
                          {booking.startTime}–{booking.endTime}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
                          <Users className="h-5 w-5 text-blue-500" />
                          {booking.participants}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        <StatusBadge status={booking.status} />
                      </td>

                      <td className="px-5 py-5 text-right">
                        <Link
                          to={`/bookings/${booking._id}`}
                          className="inline-flex items-center gap-2 rounded-xl border border-blue-500 bg-white px-4 py-2.5 text-sm font-bold text-blue-700 transition duration-300 hover:bg-blue-600 hover:text-white hover:shadow-md"
                        >
                          View details
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Bottom action section */}
      <section className="mt-5 overflow-hidden rounded-2xl border border-cyan-100 bg-gradient-to-r from-blue-50 via-cyan-50 to-emerald-50 p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-md shadow-cyan-200">
              <Compass className="h-7 w-7" />
            </span>

            <div>
              <h2 className="text-xl font-bold text-blue-950">
                Need another space?
              </h2>

              <p className="mt-1 text-sm text-slate-600">
                Browse our campus spaces or check real-time availability to
                make a new booking.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/resources"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 px-6 py-3 font-bold text-white shadow-md shadow-cyan-200 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
            >
              <CalendarCheck className="h-5 w-5" />
              Browse resources
            </Link>

            <Link
              to="/availability"
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-orange-400 bg-white px-6 py-3 font-bold text-orange-600 transition duration-300 hover:bg-orange-500 hover:text-white hover:shadow-md"
            >
              <CalendarDays className="h-5 w-5" />
              Check availability
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MyBookings;