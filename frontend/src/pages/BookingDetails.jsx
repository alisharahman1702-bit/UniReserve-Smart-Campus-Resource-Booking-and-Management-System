import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  Bookmark,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";

import { apiFetch } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import Loading from "../components/ui/Loading";

const BookingDetails = () => {
  const { id } = useParams();
  const { isAdmin } = useAuth();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);

  const load = () => {
    setLoading(true);

    apiFetch(`/bookings/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setBooking(data?.success ? data.booking : null);
      })
      .catch(() => setBooking(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCancel = () => {
    setError("");
    setMessage("");
    setWorking(true);

    apiFetch(`/bookings/${id}/cancel`, {
      method: "PATCH",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) {
          setMessage("Booking cancelled successfully.");

          setBooking((previousBooking) => ({
            ...previousBooking,
            status: "Cancelled",
          }));
        } else {
          setError(data?.message || "Could not cancel this booking.");
        }
      })
      .catch(() => {
        setError("Could not reach the server.");
      })
      .finally(() => {
        setWorking(false);
      });
  };

  if (loading) {
    return <Loading label="Loading booking..." />;
  }

  if (!booking) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center font-['Times_New_Roman']">
        <p className="text-lg text-slate-600">
          This booking could not be found.
        </p>

        <Link
          to={isAdmin ? "/admin/bookings" : "/my-bookings"}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to bookings
        </Link>
      </div>
    );
  }

  const cancellable =
    booking.status === "Pending" || booking.status === "Approved";

  const resourceName =
    booking.resource?.name ||
    booking.resourceNameSnapshot ||
    "Campus Resource";

  const backPath = isAdmin ? "/admin/bookings" : "/my-bookings";

  const status = booking.status || "Pending";
  const isPending = status === "Pending";
  const isApproved = status === "Approved";
  const isRejected = status === "Rejected";
  const isCancelled = status === "Cancelled";

  const statusText = isPending
    ? "Pending admin review"
    : isApproved
      ? "Booking approved"
      : isRejected
        ? "Booking request rejected"
        : isCancelled
          ? "Booking cancelled"
          : status;

  const statusPillClass = isApproved
    ? "border-emerald-500 text-emerald-700"
    : isRejected || isCancelled
      ? "border-red-500 text-red-600"
      : "border-amber-500 text-amber-700";

  const statusIconClass = isApproved
    ? "text-emerald-600"
    : isRejected || isCancelled
      ? "text-red-600"
      : "text-amber-600";

  return (
    <section
      className="
        relative left-1/2 -my-8 w-screen -translate-x-1/2
        overflow-hidden bg-[#eaf9ff] bg-cover bg-center bg-no-repeat
        font-['Times_New_Roman'] text-[#071f49]
      "
      style={{
        backgroundImage: "url('/images/auth-background.png')",
      }}
    >
      <div className="mx-auto flex min-h-[calc(100vh-190px)] w-full max-w-[1120px] flex-col px-4 py-7 sm:px-6 lg:px-8">
        {/* Top back link */}
        <Link
          to={backPath}
          className="
            mb-5 inline-flex w-fit items-center gap-2
            text-base font-bold text-blue-700 transition
            hover:-translate-x-1 hover:text-blue-900
          "
        >
          <ArrowLeft className="h-5 w-5" />

          {isAdmin ? "Back to Bookings" : "Back to My Bookings"}
        </Link>

        {/* Success message */}
        {message ? (
          <div
            role="status"
            className="mb-4 rounded-xl border border-emerald-300 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-700"
          >
            {message}
          </div>
        ) : null}

        {/* Error message */}
        {error ? (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-300 bg-red-50 px-5 py-3 text-sm font-semibold text-red-700"
          >
            {error}
          </div>
        ) : null}

        {/* Main card */}
        <article
          className="
            relative overflow-hidden rounded-[24px] border border-white
            bg-white shadow-[0_22px_55px_rgba(8,84,130,0.18)]
          "
        >
          {/* Gradient top border */}
          <div className="absolute inset-x-0 top-0 h-[7px] bg-gradient-to-r from-blue-600 via-cyan-400 to-emerald-500" />

          <div className="px-6 pb-6 pt-8 sm:px-9 lg:px-12">
            {/* Card header */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-center gap-5">
                <CalendarDays
                  className="h-14 w-14 shrink-0 text-blue-600"
                  strokeWidth={1.9}
                />

                <div className="border-l border-slate-300 pl-5">
                  <h1 className="text-3xl font-bold leading-none text-[#071b43] sm:text-4xl">
                    {resourceName}
                  </h1>

                  <p className="mt-2 text-sm font-bold uppercase tracking-[0.14em] text-[#162e56] sm:text-base">
                    Booking Request
                  </p>
                </div>
              </div>

              <span
                className={`
                  inline-flex w-fit items-center justify-center rounded-full
                  border-2 bg-white px-6 py-2 text-base font-bold
                  sm:text-lg ${statusPillClass}
                `}
              >
                {status}
              </span>
            </div>

            {/* Status progress */}
            <div className="mx-auto mt-7 grid max-w-[760px] grid-cols-[auto_1fr_auto_1fr_auto] items-start">
              {/* Submitted */}
              <div className="flex flex-col items-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white shadow-md">
                  <Check className="h-6 w-6" strokeWidth={3} />
                </span>

                <span className="mt-2 whitespace-nowrap text-sm font-bold sm:text-base">
                  Submitted
                </span>
              </div>

              <div className="mt-5 h-[2px] bg-blue-500" />

              {/* Under review */}
              <div className="flex flex-col items-center">
                <span
                  className={`
                    flex h-10 w-10 items-center justify-center
                    rounded-full border-[4px] bg-white shadow-sm
                    ${
                      isPending
                        ? "border-amber-500 text-amber-600"
                        : isApproved || isRejected || isCancelled
                          ? "border-blue-500 text-blue-600"
                          : "border-slate-300 text-slate-400"
                    }
                  `}
                >
                  <Clock3 className="h-5 w-5" strokeWidth={2.5} />
                </span>

                <span className="mt-2 whitespace-nowrap text-sm font-bold sm:text-base">
                  Under review
                </span>
              </div>

              <div
                className={`mt-5 h-[2px] ${
                  isApproved || isRejected || isCancelled
                    ? "bg-blue-500"
                    : "bg-slate-300"
                }`}
              />

              {/* Decision */}
              <div className="flex flex-col items-center">
                <span
                  className={`
                    flex h-10 w-10 items-center justify-center
                    rounded-full border-[4px] bg-white
                    ${
                      isApproved
                        ? "border-emerald-500 text-emerald-600"
                        : isRejected || isCancelled
                          ? "border-red-500 text-red-600"
                          : "border-slate-300 text-slate-400"
                    }
                  `}
                >
                  {isApproved || isRejected || isCancelled ? (
                    <Check className="h-5 w-5" strokeWidth={3} />
                  ) : null}
                </span>

                <span className="mt-2 whitespace-nowrap text-sm font-bold sm:text-base">
                  Decision
                </span>
              </div>
            </div>

            {/* Request status */}
            <div className="mt-7 flex items-center gap-3">
              <ShieldCheck
                className={`h-8 w-8 shrink-0 ${statusIconClass}`}
                strokeWidth={2}
              />

              <p className="text-base text-[#071b43] sm:text-xl">
                <span className="font-bold">Request Status:</span>{" "}
                <span>{statusText}</span>
              </p>
            </div>

            {/* Booking information */}
            <section className="mt-5">
              <h2 className="text-3xl font-bold text-[#071b43] sm:text-[34px]">
                Booking Information
              </h2>

              <div className="mt-5 grid gap-x-20 gap-y-6 md:grid-cols-2">
                {/* Left column */}
                <div className="flex flex-col gap-5">
                  {/* Date */}
                  <div className="flex items-center gap-5">
                    <CalendarDays
                      className="h-11 w-11 shrink-0 text-blue-600"
                      strokeWidth={1.8}
                    />

                    <div>
                      <p className="text-base font-medium leading-none text-[#172b4d] sm:text-lg">
                        Date
                      </p>

                      <p className="mt-1 text-xl font-bold text-[#071b43] sm:text-2xl">
                        {booking.date}
                      </p>
                    </div>
                  </div>

                  {/* Participants */}
                  <div className="flex items-center gap-5">
                    <Users
                      className="h-11 w-11 shrink-0 text-emerald-600"
                      strokeWidth={1.8}
                    />

                    <div>
                      <p className="text-base font-medium leading-none text-[#172b4d] sm:text-lg">
                        Participants
                      </p>

                      <p className="mt-1 text-xl font-bold text-[#071b43] sm:text-2xl">
                        {booking.participants} participants
                      </p>
                    </div>
                  </div>

                  {/* Purpose */}
                  <div className="flex items-center gap-5">
                    <Bookmark
                      className="h-11 w-11 shrink-0 text-green-600"
                      strokeWidth={1.8}
                    />

                    <div>
                      <p className="text-base font-medium leading-none text-[#172b4d] sm:text-lg">
                        Purpose
                      </p>

                      <p className="mt-1 text-xl font-bold text-[#071b43] sm:text-2xl">
                        {booking.purpose}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right column */}
                <div className="flex flex-col gap-10">
                  {/* Time */}
                  <div className="flex items-center gap-5">
                    <Clock3
                      className="h-11 w-11 shrink-0 text-cyan-500"
                      strokeWidth={1.8}
                    />

                    <div>
                      <p className="text-base font-medium leading-none text-[#172b4d] sm:text-lg">
                        Time
                      </p>

                      <p className="mt-1 text-xl font-bold text-[#071b43] sm:text-2xl">
                        {booking.startTime}–{booking.endTime}
                      </p>
                    </div>
                  </div>

                  {/* Location */}
                  {booking.resource?.location ? (
                    <div className="flex items-center gap-5">
                      <MapPin
                        className="h-12 w-12 shrink-0 text-violet-600"
                        strokeWidth={1.8}
                      />

                      <div>
                        <p className="text-base font-medium leading-none text-[#172b4d] sm:text-lg">
                          Location
                        </p>

                        <p className="mt-1 text-xl font-bold text-[#071b43] sm:text-2xl">
                          {booking.resource.location}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </section>

            {/* Notes */}
            {booking.notes ? (
              <section className="mt-6 border-t border-slate-200 pt-4">
                <p className="font-bold text-[#071b43]">Notes</p>

                <p className="mt-1 text-slate-600">{booking.notes}</p>
              </section>
            ) : null}

            {/* Rejection reason */}
            {isRejected && booking.rejectionReason ? (
              <section className="mt-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                <span className="font-bold">Rejection reason:</span>{" "}
                {booking.rejectionReason}
              </section>
            ) : null}

            {/* Admin user information */}
            {isAdmin && booking.user ? (
              <section className="mt-5 border-t border-slate-200 pt-4 text-sm text-slate-500">
                Requested by{" "}
                <span className="font-semibold text-slate-700">
                  {booking.user.name}
                </span>{" "}
                ({booking.user.email}, {booking.user.role})
              </section>
            ) : null}

            {/* Only cancel button */}
            {cancellable ? (
              <div className="mt-7 flex justify-end border-t border-slate-300 pt-5">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={working}
                  className="
                    inline-flex min-h-12 items-center justify-center
                    rounded-lg border-2 border-red-500 bg-white px-7
                    text-base font-bold text-red-600 transition
                    hover:bg-red-600 hover:text-white
                    disabled:cursor-not-allowed disabled:opacity-60
                  "
                >
                  {working ? (
                    <>
                      <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Cancelling...
                    </>
                  ) : (
                    "Cancel booking"
                  )}
                </button>
              </div>
            ) : null}
          </div>
        </article>
      </div>
    </section>
  );
};

export default BookingDetails;