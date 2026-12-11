import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  Building2,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Search,
  XCircle,
  Zap,
  Users,
  Lightbulb,
  ArrowRight,
} from "lucide-react";

import { apiFetch } from "../utils/api";
import Loading from "../components/ui/Loading";

// Asia/Dhaka campus date as YYYY-MM-DD.
const campusToday = () => {
  const bst = new Date(Date.now() + 6 * 60 * 60 * 1000);
  return bst.toISOString().slice(0, 10);
};

// Returns a campus date a given number of days after today as YYYY-MM-DD.
const campusDateAfter = (days) => {
  const date = new Date(`${campusToday()}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const AvailabilityCheck = () => {
  const [searchParams] = useSearchParams();
  const preselected = searchParams.get("resource") || "";

  const [resources, setResources] = useState([]);
  const [loadingResources, setLoadingResources] = useState(true);

  const [result, setResult] = useState(null);
  const [checkedResource, setCheckedResource] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/resources")
      .then((res) => res.json())
      .then((data) => setResources(data?.resources || []))
      .catch(() => setResources([]))
      .finally(() => setLoadingResources(false));
  }, []);

  const handleCheck = (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setChecking(true);

    const form = e.target;
    const selectedResource = form.resource.value;
    setCheckedResource(selectedResource);

    const query = new URLSearchParams({
      resource: selectedResource,
      date: form.date.value,
      startTime: form.startTime.value,
      endTime: form.endTime.value,
    });

    apiFetch(`/bookings/availability?${query.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) setResult(data);
        else setError(data?.message || "Could not check availability.");
      })
      .catch(() => setError("Could not reach the server."))
      .finally(() => setChecking(false));
  };

  if (loadingResources) return <Loading label="Loading resources..." />;

  const features = [
    {
      icon: Zap,
      title: "Real-time availability",
      text: "See what's free now",
    },
    {
      icon: CalendarDays,
      title: "Flexible booking",
      text: "Book today or up to 4 days ahead",
    },
    {
      icon: Users,
      title: "For a better campus",
      text: "Learn. Create. Belong.",
    },
  ];

  const tips = [
    {
      icon: CalendarDays,
      title: "Be flexible",
      text: "If your preferred time isn't available, try a different time or resource.",
    },
    {
      icon: Users,
      title: "Consider group size",
      text: "Choose a space that fits your needs for a comfortable experience.",
    },
    {
      icon: Clock3,
      title: "4-day advance booking",
      text: "Choose today or any date within the next 4 days.",
    },
  ];

  return (
    <div className="font-['Times_New_Roman'] text-slate-800">
      {/* ===== Full-width hero with wave background ===== */}
      <section className="relative -mt-8 left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen overflow-hidden py-12">
        <img
          src="/images/welcome-bg.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-white/25" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-3xl">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.32em] text-slate-600">
                UniReserve
              </p>

              <h1 className="text-4xl font-bold text-[#16324F] sm:text-5xl">
                Check Availability
              </h1>
            </div>
          </div>

          {/* feature row */}
          <div className="mt-6 flex flex-wrap gap-8">
            {features.map((f) => (
              <div key={f.title} className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white shadow">
                  <f.icon className="h-5 w-5" />
                </span>

                <div>
                  <p className="font-bold text-[#16324F]">{f.title}</p>
                  <p className="text-sm text-slate-500">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Form + tips ===== */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Form card (spans 2 cols) */}
        <form
          onSubmit={handleCheck}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-2"
        >
          {/* Step indicator */}
          <div className="mb-7 grid grid-cols-1 gap-3 border-b border-slate-100 pb-6 sm:grid-cols-3 sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold text-white shadow-sm">
                1
              </span>

              <div>
                <p className="font-semibold text-[#16324F]">
                  Select &amp; Search
                </p>
                <p className="text-xs text-slate-500">
                  Choose your resource and time
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-slate-50 font-bold text-slate-500">
                2
              </span>

              <div>
                <p className="font-medium text-slate-500">
                  View Availability
                </p>
                <p className="text-xs text-slate-400">
                  See matching results
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-slate-50 font-bold text-slate-500">
                3
              </span>

              <div>
                <p className="font-medium text-slate-500">Book</p>
                <p className="text-xs text-slate-400">
                  Confirm and reserve
                </p>
              </div>
            </div>
          </div>

          {/* Fields */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <fieldset className="lg:col-span-1">
              <label
                htmlFor="resource"
                className="mb-2 flex items-center gap-2 font-semibold text-[#16324F]"
              >
                <Building2 className="h-4 w-4 text-blue-600" />
                Resource
              </label>

              <select
                id="resource"
                name="resource"
                required
                defaultValue={preselected}
                className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-700 outline-none focus:border-blue-500"
              >
                <option value="" disabled>
                  Select a resource
                </option>

                {resources.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.name} — {r.category}
                  </option>
                ))}
              </select>
            </fieldset>

            <fieldset>
              <label
                htmlFor="date"
                className="mb-2 flex items-center gap-2 font-semibold text-[#16324F]"
              >
                <CalendarDays className="h-4 w-4 text-orange-500" />
                Date
              </label>

              <input
                id="date"
                name="date"
                type="date"
                required
                defaultValue={campusToday()}
                min={campusToday()}
                max={campusDateAfter(4)}
                className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-700 outline-none focus:border-orange-400"
              />
            </fieldset>

            <fieldset>
              <label
                htmlFor="startTime"
                className="mb-2 flex items-center gap-2 font-semibold text-[#16324F]"
              >
                <Clock3 className="h-4 w-4 text-blue-600" />
                Start time
              </label>

              <input
                id="startTime"
                name="startTime"
                type="time"
                required
                className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-700 outline-none focus:border-blue-500"
              />
            </fieldset>

            <fieldset>
              <label
                htmlFor="endTime"
                className="mb-2 flex items-center gap-2 font-semibold text-[#16324F]"
              >
                <Clock3 className="h-4 w-4 text-emerald-600" />
                End time
              </label>

              <input
                id="endTime"
                name="endTime"
                type="time"
                required
                className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-700 outline-none focus:border-emerald-500"
              />
            </fieldset>
          </div>

          {/* Check button */}
          <button
            type="submit"
            disabled={checking}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 font-bold text-white shadow-md transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {checking ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Checking availability...
              </>
            ) : (
              <>
                <Search className="h-5 w-5" />
                Check availability
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          {/* Ready message */}
          {!result && !error && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-100 bg-emerald-50 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                  <CheckCircle2 className="h-6 w-6" />
                </span>

                <div>
                  <p className="font-bold text-[#16324F]">
                    Ready to check availability!
                  </p>

                  <p className="text-sm text-slate-500">
                    Select a resource, date and time above to see live
                    availability and book your space.
                  </p>
                </div>
              </div>

              <p className="hidden items-center gap-2 text-sm italic text-slate-500 sm:flex">
                <CalendarDays className="h-5 w-5 text-emerald-600" />
                "Great spaces fuel great ideas."
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              <XCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Result */}
          {result && (
            <div
              className={`mt-5 flex items-center gap-3 rounded-xl border px-5 py-4 ${
                result.available
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-orange-200 bg-orange-50 text-orange-800"
              }`}
            >
              {result.available ? (
                <CheckCircle2 className="h-6 w-6 shrink-0" />
              ) : (
                <XCircle className="h-6 w-6 shrink-0" />
              )}

              <div>
                <p className="font-bold">
                  {result.available
                    ? "Resource is available"
                    : "Resource is not available"}
                </p>

                <p className="text-sm">{result.reason}</p>
              </div>
            </div>
          )}

          {/* Approved bookings that day */}
          {result?.approvedForDay?.length ? (
            <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="mb-3 font-bold text-[#16324F]">
                Already approved that day
              </p>

              <ul className="flex flex-col gap-2 text-sm text-slate-600">
                {result.approvedForDay.map((b) => (
                  <li
                    key={b._id}
                    className="rounded-lg border border-slate-100 bg-slate-50 px-4 py-2"
                  >
                    <span className="font-semibold text-slate-700">
                      {b.startTime}–{b.endTime}
                    </span>

                    {b.purpose ? ` · ${b.purpose}` : ""}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* Booking link */}
          {result?.available && checkedResource ? (
            <div className="mt-5 flex justify-end">
              <Link
                to={`/book/${checkedResource}`}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Go to booking form
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : null}
        </form>

        {/* Booking tips panel */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-bold text-[#16324F]">
              Booking tips
            </h2>
          </div>

          <div className="flex flex-col gap-5">
            {tips.map((t) => (
              <div key={t.title} className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                  <t.icon className="h-5 w-5" />
                </span>

                <div>
                  <p className="font-bold text-[#16324F]">{t.title}</p>
                  <p className="text-sm text-slate-500">{t.text}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default AvailabilityCheck;
