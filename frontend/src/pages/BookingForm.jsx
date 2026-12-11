import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Layers3,
  StickyNote,
  Users,
} from "lucide-react";

import { apiFetch } from "../utils/api";
import Loading from "../components/ui/Loading";

// Asia/Dhaka অনুযায়ী YYYY-MM-DD date তৈরি করে।
const getCampusDate = (additionalDays = 0) => {
  const bangladeshTime = new Date(
    Date.now() + 6 * 60 * 60 * 1000
  );

  bangladeshTime.setUTCDate(
    bangladeshTime.getUTCDate() + additionalDays
  );

  return bangladeshTime.toISOString().slice(0, 10);
};

const INPUT = `
  h-11 w-full rounded-lg border border-blue-300
  bg-white/90 px-4 text-base text-[#082b61]
  outline-none transition
  placeholder:text-slate-400
  hover:border-blue-400
  focus:border-blue-500
  focus:bg-white
  focus:ring-4 focus:ring-blue-100
`;

const LABEL = `
  mb-1.5 flex items-center gap-2
  text-base font-bold text-[#071f4e]
`;

const BookingForm = () => {
  const { resourceId } = useParams();
  const navigate = useNavigate();

  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const minimumDate = getCampusDate(0);
  const maximumDate = getCampusDate(4);

  useEffect(() => {
    apiFetch(`/resources/${resourceId}`)
      .then((res) => res.json())
      .then((data) => {
        setResource(data?.success ? data.resource : null);
      })
      .catch(() => setResource(null))
      .finally(() => setLoading(false));
  }, [resourceId]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    const form = event.currentTarget;

    const payload = {
      resource: resourceId,
      date: form.date.value,
      startTime: form.startTime.value,
      endTime: form.endTime.value,
      purpose: form.purpose.value.trim(),
      participants: Number(form.participants.value),
      notes: form.notes.value.trim(),
    };

    try {
      const response = await apiFetch("/bookings", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data?.success) {
        navigate(`/bookings/${data.booking._id}`);
      } else {
        setError(
          data?.message || "Could not submit booking."
        );
      }
    } catch {
      setError(
        "Could not reach the server. Is the backend running?"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loading label="Loading resource..." />;
  }

  if (!resource) {
    return (
      <div className="py-16 text-center font-['Times_New_Roman']">
        <p className="text-lg text-slate-600">
          This resource could not be found.
        </p>

        <Link
          to="/resources"
          className="
            mt-4 inline-flex items-center gap-2
            rounded-lg bg-blue-600 px-5 py-2.5
            font-semibold text-white transition
            hover:bg-blue-700
          "
        >
          <ArrowLeft className="h-4 w-4" />
          Back to resources
        </Link>
      </div>
    );
  }

  const bookable = resource.status === "Available";

  return (
    <section
      className="
        relative left-1/2 -my-8 w-screen
        -translate-x-1/2 overflow-hidden
        bg-[#effaff] bg-cover bg-center bg-no-repeat
        px-4 py-6 font-['Times_New_Roman']
        text-[#071f4e]
        sm:px-6 sm:py-7
      "
      style={{
        backgroundImage:
          "linear-gradient(rgba(239,250,255,0.60), rgba(232,249,255,0.68)), url('/images/auth-background.png')",
      }}
    >
      <div className="mx-auto w-full max-w-5xl">
        {/* Back link */}
        <Link
          to={`/resources/${resourceId}`}
          className="
            mb-4 inline-flex items-center gap-2
            rounded-lg px-2 py-1
            text-sm font-bold text-[#164f91]
            transition
            hover:bg-white/60 hover:text-blue-700
          "
        >
          <ArrowLeft className="h-4 w-4" />
          Back to resource
        </Link>

        {/* Resource summary card */}
        <article
          className="
            relative overflow-hidden rounded-[22px]
            border border-white/90 bg-white/95
            px-6 py-5
            shadow-[0_14px_35px_rgba(14,116,144,0.16)]
            backdrop-blur-md
          "
        >
          {/* Gradient top border */}
          <div
            className="
              absolute inset-x-0 top-0 h-[7px]
              bg-gradient-to-r
              from-blue-600 via-cyan-500 to-emerald-500
            "
          />

          <div
            className="
              grid grid-cols-1 items-center
              divide-y divide-slate-200
              md:grid-cols-[1.35fr_1fr_0.8fr_0.9fr]
              md:divide-x md:divide-y-0
            "
          >
            {/* Resource name */}
            <div className="flex items-center gap-4 py-3 md:pr-6">
              <BookOpen
                className="h-8 w-8 shrink-0 text-blue-600"
                strokeWidth={2}
              />

              <h1 className="text-2xl font-bold text-[#071f4e]">
                Book: {resource.name}
              </h1>
            </div>

            {/* Category */}
            <div
              className="
                flex items-center gap-3 py-3
                md:px-6
              "
            >
              <Layers3
                className="h-7 w-7 shrink-0 text-blue-600"
                strokeWidth={2}
              />

              <div>
                <p className="font-bold text-[#071f4e]">
                  Category
                </p>

                <p className="mt-0.5 text-sm text-slate-600">
                  {resource.category}
                </p>
              </div>
            </div>

            {/* Capacity */}
            <div
              className="
                flex items-center gap-3 py-3
                md:px-6
              "
            >
              <Users
                className="h-7 w-7 shrink-0 text-blue-600"
                strokeWidth={2}
              />

              <div>
                <p className="font-bold text-[#071f4e]">
                  Capacity
                </p>

                <p className="mt-0.5 text-sm text-slate-600">
                  {resource.capacity}
                </p>
              </div>
            </div>

            {/* Status */}
            <div
              className="
                flex items-center gap-3 py-3
                md:pl-6
              "
            >
              <CheckCircle2
                className={`
                  h-7 w-7 shrink-0
                  ${
                    bookable
                      ? "text-emerald-600"
                      : "text-orange-500"
                  }
                `}
                strokeWidth={2}
              />

              <div>
                <p className="font-bold text-[#071f4e]">
                  Status
                </p>

                <span
                  className={`
                    mt-1 inline-flex rounded-full
                    px-4 py-1 text-sm font-bold
                    ${
                      bookable
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-orange-100 text-orange-700"
                    }
                  `}
                >
                  {resource.status}
                </span>
              </div>
            </div>
          </div>
        </article>

        {/* Unavailable warning */}
        {!bookable && (
          <div
            role="alert"
            className="
              mt-4 rounded-xl border border-orange-200
              bg-orange-50 px-4 py-3
              text-sm font-semibold text-orange-800
            "
          >
            This resource is marked “{resource.status}” and
            cannot be booked right now.
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="
              mt-4 rounded-xl border border-red-200
              bg-red-50 px-4 py-3
              text-sm font-semibold text-red-700
            "
          >
            {error}
          </div>
        )}

        {/* Booking form card */}
        <form
          onSubmit={handleSubmit}
          className="
            relative mt-5 overflow-hidden
            rounded-[22px] border border-white/90
            bg-white/95 px-6 pb-6 pt-5
            shadow-[0_18px_45px_rgba(14,116,144,0.18)]
            backdrop-blur-md
            sm:px-8 sm:pb-7
          "
        >
          {/* Gradient top border */}
          <div
            className="
              absolute inset-x-0 top-0 h-[7px]
              bg-gradient-to-r
              from-blue-600 via-cyan-500 to-emerald-500
            "
          />

          {/* Booking progress */}
          <div className="mb-5 mt-1">
            <div
              className="
                relative grid grid-cols-3
                items-start text-center
              "
            >
              {/* Connecting line */}
              <div
                className="
                  absolute left-[16.67%] right-[16.67%]
                  top-4 h-px bg-slate-300
                "
              />

              {/* Step 1 */}
              <div className="relative z-10 flex flex-col items-center">
                <span
                  className="
                    flex h-8 w-8 items-center justify-center
                    rounded-full bg-blue-600
                    font-bold text-white
                    shadow-md shadow-blue-200
                  "
                >
                  1
                </span>

                <span
                  className="
                    mt-1 rounded-full bg-blue-100
                    px-4 py-1 text-sm font-bold
                    text-blue-800
                  "
                >
                  Select details
                </span>
              </div>

              {/* Step 2 */}
              <div className="relative z-10 flex flex-col items-center">
                <span
                  className="
                    flex h-8 w-8 items-center justify-center
                    rounded-full border-2 border-slate-400
                    bg-white font-bold text-slate-600
                  "
                >
                  2
                </span>

                <span className="mt-2 text-sm font-semibold text-slate-600">
                  Review request
                </span>
              </div>

              {/* Step 3 */}
              <div className="relative z-10 flex flex-col items-center">
                <span
                  className="
                    flex h-8 w-8 items-center justify-center
                    rounded-full border-2 border-slate-400
                    bg-white font-bold text-slate-600
                  "
                >
                  3
                </span>

                <span className="mt-2 text-sm font-semibold text-slate-600">
                  Admin approval
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3.5">
            {/* Date */}
            <fieldset>
              <label className={LABEL} htmlFor="date">
                <CalendarDays className="h-5 w-5 text-orange-500" />
                Date (today or up to 4 days ahead)
              </label>

              <input
                id="date"
                name="date"
                type="date"
                required
                min={minimumDate}
                max={maximumDate}
                defaultValue={minimumDate}
                className={INPUT}
              />
            </fieldset>

            {/* Start and end time */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <fieldset>
                <label className={LABEL} htmlFor="startTime">
                  <Clock3 className="h-5 w-5 text-blue-600" />
                  Start time
                </label>

                <input
                  id="startTime"
                  name="startTime"
                  type="time"
                  required
                  className={INPUT}
                />
              </fieldset>

              <fieldset>
                <label className={LABEL} htmlFor="endTime">
                  <Clock3 className="h-5 w-5 text-emerald-600" />
                  End time
                </label>

                <input
                  id="endTime"
                  name="endTime"
                  type="time"
                  required
                  className={INPUT}
                />
              </fieldset>
            </div>

            {/* Participants */}
            <fieldset>
              <label className={LABEL} htmlFor="participants">
                <Users className="h-5 w-5 text-blue-600" />
                Number of participants
              </label>

              <input
                id="participants"
                name="participants"
                type="number"
                min={1}
                max={resource.capacity}
                required
                defaultValue={1}
                className={INPUT}
              />

              <p className="mt-1 text-xs text-slate-500">
                Maximum {resource.capacity}
              </p>
            </fieldset>

            {/* Purpose */}
            <fieldset>
              <label className={LABEL} htmlFor="purpose">
                <FileText className="h-5 w-5 text-blue-600" />
                Purpose
              </label>

              <input
                id="purpose"
                name="purpose"
                type="text"
                required
                className={INPUT}
                placeholder="e.g. Group study session"
              />
            </fieldset>

            {/* Notes */}
            <fieldset>
              <label className={LABEL} htmlFor="notes">
                <StickyNote className="h-5 w-5 text-slate-500" />
                Notes (optional)
              </label>

              <textarea
                id="notes"
                name="notes"
                rows={2}
                className="
                  w-full resize-y rounded-lg
                  border border-blue-300
                  bg-white/90 px-4 py-3
                  text-base text-[#082b61]
                  outline-none transition
                  placeholder:text-slate-400
                  hover:border-blue-400
                  focus:border-blue-500
                  focus:bg-white
                  focus:ring-4 focus:ring-blue-100
                "
                placeholder="Anything the admin should know"
              />
            </fieldset>

            {/* Submit button */}
            <button
              type="submit"
              disabled={submitting || !bookable}
              className="
                group flex h-12 w-full
                items-center justify-center gap-3
                rounded-xl
                bg-gradient-to-r
                from-blue-600 via-cyan-500 to-emerald-500
                px-6 text-lg font-bold text-white
                shadow-[0_12px_28px_rgba(14,165,233,0.25)]
                transition duration-300
                hover:-translate-y-0.5
                hover:shadow-[0_16px_34px_rgba(14,165,233,0.35)]
                focus:outline-none
                focus:ring-4 focus:ring-cyan-200
                disabled:cursor-not-allowed
                disabled:opacity-60
                disabled:hover:translate-y-0
              "
            >
              {submitting ? (
                <>
                  <span
                    className="
                      h-5 w-5 animate-spin rounded-full
                      border-2 border-white/40
                      border-t-white
                    "
                  />
                  Submitting...
                </>
              ) : (
                <>
                  Submit booking request

                  <ArrowRight
                    className="
                      h-5 w-5 transition-transform
                      duration-300
                      group-hover:translate-x-1
                    "
                  />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};

export default BookingForm;