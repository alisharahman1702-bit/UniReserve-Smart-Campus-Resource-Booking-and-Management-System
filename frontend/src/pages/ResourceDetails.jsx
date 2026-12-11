import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import {
  MapPin,
  Users,
  Layers,
  Info,
  ArrowLeft,
  CalendarCheck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { apiFetch } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import Loading from "../components/ui/Loading";
import StatusBadge from "../components/ui/StatusBadge";

// Category -> photo (all files live in public/images)
const CATEGORY_IMAGE = {
  "Computer Lab": "/images/computer-lab.jpg",
  "Seminar Room": "/images/seminar-room.jpg",
  Auditorium: "/images/auditorium.jpg",
  "Conference Room": "/images/conference-room.jpg",
  "Sports Field": "/images/sports-field.jpg",
  "Meeting Room": "/images/meeting-room.jpg",
  "Indoor Games Room": "/images/indoor-games.jpg",
};

const ResourceDetails = () => {
  const { id } = useParams();
  const { isLoggedIn } = useAuth();

  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiFetch(`/resources/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) setResource(data.resource);
        else setNotFound(true);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading label="Loading resource..." />;

  if (notFound || !resource) {
    return (
      <div className="py-16 text-center font-['Times_New_Roman']">
        <p className="text-lg text-slate-600">This resource could not be found.</p>
        <Link
          to="/resources"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700"
        >
          Back to resources
        </Link>
      </div>
    );
  }

  const bookable = resource.status === "Available";

  const facilitiesList = Array.isArray(resource.facilities)
    ? resource.facilities
    : typeof resource.facilities === "string"
    ? resource.facilities.split(",").map((f) => f.trim()).filter(Boolean)
    : [];

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5 font-['Times_New_Roman'] text-slate-900">
      <Link
        to="/resources"
        className="flex w-fit items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to resources
      </Link>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Cover image */}
        <div className="relative h-56 overflow-hidden sm:h-64">
          <img
            src={CATEGORY_IMAGE[resource.category] || "/images/hero-bg.png"}
            alt={resource.name}
            className="h-full w-full object-cover"
          />
          <span className="absolute left-4 top-4 rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white shadow">
            {resource.category}
          </span>
          <span
            className={`absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-semibold shadow ${
              resource.status === "Available"
                ? "bg-emerald-500 text-white"
                : "bg-white text-slate-700"
            }`}
          >
            {resource.status}
          </span>
        </div>

        <div className="flex flex-col gap-5 p-6 sm:p-8">
          {/* Title row */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h1 className="text-3xl font-bold text-slate-900">{resource.name}</h1>
            <StatusBadge status={resource.status} kind="resource" />
          </div>

          {/* Meta */}
          <div className="flex flex-wrap gap-5 text-slate-600">
            <span className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-600" /> {resource.category}
            </span>
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-blue-600" /> {resource.location || "—"}
            </span>
            <span className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" /> Capacity: {resource.capacity}
            </span>
          </div>

          {resource.description ? (
            <p className="leading-relaxed text-slate-600">{resource.description}</p>
          ) : null}

          {/* Facilities */}
          {facilitiesList.length ? (
            <div>
              <p className="mb-2 font-bold text-slate-800">Facilities</p>
              <div className="flex flex-wrap gap-2">
                {facilitiesList.map((f, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm font-medium text-slate-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    {f}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {/* Unavailable warning */}
          {!bookable ? (
            <div className="flex items-center gap-3 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800">
              <Info className="h-5 w-5 shrink-0" />
              <span>
                This resource is currently marked "{resource.status}" and cannot be
                booked right now.
              </span>
            </div>
          ) : null}

          {/* Actions */}
          <div className="mt-2 flex flex-wrap justify-end gap-3">
            {isLoggedIn ? (
              <>
                <Link
                  to={`/availability?resource=${resource._id}`}
                  className="flex items-center gap-2 rounded-lg border border-blue-500 bg-white px-5 py-2.5 font-semibold text-blue-700 transition hover:bg-blue-50"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Check availability
                </Link>

                {bookable ? (
                  <Link
                    to={`/book/${resource._id}`}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-blue-700"
                  >
                    Book this resource
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <span className="flex cursor-not-allowed items-center gap-2 rounded-lg bg-slate-200 px-5 py-2.5 font-semibold text-slate-400">
                    Book this resource
                  </span>
                )}
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700"
              >
                Log in to book
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceDetails;