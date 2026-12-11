import { Link } from "react-router";
import {
  ArrowRight,
  Building2,
  Gamepad2,
  MapPin,
  Monitor,
  Presentation,
  Trophy,
  Users,
  UsersRound,
} from "lucide-react";

import StatusBadge from "./StatusBadge";

// Resource category অনুযায়ী icon এবং হালকা accent colour।
const categoryStyles = {
  "Computer Lab": {
    icon: Monitor,
    border: "border-l-cyan-500",
    iconBackground: "bg-cyan-50",
    iconColor: "text-cyan-700",
    badge: "border-cyan-100 bg-cyan-50 text-cyan-700",
  },

  "Seminar Room": {
    icon: Presentation,
    border: "border-l-indigo-500",
    iconBackground: "bg-indigo-50",
    iconColor: "text-indigo-700",
    badge: "border-indigo-100 bg-indigo-50 text-indigo-700",
  },

  Auditorium: {
    icon: Building2,
    border: "border-l-violet-500",
    iconBackground: "bg-violet-50",
    iconColor: "text-violet-700",
    badge: "border-violet-100 bg-violet-50 text-violet-700",
  },

  "Conference Room": {
    icon: UsersRound,
    border: "border-l-teal-500",
    iconBackground: "bg-teal-50",
    iconColor: "text-teal-700",
    badge: "border-teal-100 bg-teal-50 text-teal-700",
  },

  "Sports Field": {
    icon: Trophy,
    border: "border-l-orange-500",
    iconBackground: "bg-orange-50",
    iconColor: "text-orange-700",
    badge: "border-orange-100 bg-orange-50 text-orange-700",
  },

  "Meeting Room": {
    icon: Users,
    border: "border-l-blue-500",
    iconBackground: "bg-blue-50",
    iconColor: "text-blue-700",
    badge: "border-blue-100 bg-blue-50 text-blue-700",
  },

  "Indoor Games Room": {
    icon: Gamepad2,
    border: "border-l-purple-500",
    iconBackground: "bg-purple-50",
    iconColor: "text-purple-700",
    badge: "border-purple-100 bg-purple-50 text-purple-700",
  },
};

// Category না মিললে default design।
const defaultStyle = {
  icon: Building2,
  border: "border-l-indigo-500",
  iconBackground: "bg-indigo-50",
  iconColor: "text-indigo-700",
  badge: "border-indigo-100 bg-indigo-50 text-indigo-700",
};

const ResourceCard = ({ resource }) => {
  const style =
    categoryStyles[resource?.category] || defaultStyle;

  const CategoryIcon = style.icon;

  return (
    <div
      className={`
        card overflow-hidden border border-gray-200
        border-l-4 bg-white shadow-sm
        transition duration-300
        hover:-translate-y-1 hover:shadow-md
        ${style.border}
      `}
    >
      <div className="card-body gap-3">
        {/* Category icon and resource status */}
        <div className="flex items-start justify-between gap-2">
          <span
            className={`
              flex h-10 w-10 shrink-0 items-center
              justify-center rounded-lg
              ${style.iconBackground}
              ${style.iconColor}
            `}
          >
            <CategoryIcon className="h-5 w-5" />
          </span>

          <StatusBadge
            status={resource?.status}
            kind="resource"
          />
        </div>

        {/* Resource title */}
        <h2 className="card-title text-lg text-slate-900">
          {resource?.name}
        </h2>

        {/* Resource category */}
        <span
          className={`
            w-fit rounded-full border
            px-3 py-1 text-xs font-medium
            ${style.badge}
          `}
        >
          {resource?.category}
        </span>

        {/* Location and capacity */}
        <div className="flex flex-col gap-1 text-sm text-gray-600">
          <span className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />

            <span>
              {resource?.location || "—"}
            </span>
          </span>

          <span className="flex items-center gap-1.5">
            <Users className="h-4 w-4 shrink-0" />

            <span>
              Capacity: {resource?.capacity ?? "—"}
            </span>
          </span>
        </div>

        {/* Resource description */}
        {resource?.description ? (
          <p className="line-clamp-2 text-sm text-gray-500">
            {resource.description}
          </p>
        ) : null}

        {/* View details button */}
        <div className="card-actions mt-2 justify-end">
          <Link
            to={`/resources/${resource?._id}`}
            className="
              flex items-center gap-1.5 rounded-lg
              bg-gradient-to-r from-indigo-600 to-blue-600
              px-4 py-2 text-sm font-semibold text-white
              shadow-sm transition duration-300
              hover:from-indigo-700 hover:to-blue-700
              hover:shadow-md
            "
          >
            View details
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResourceCard;