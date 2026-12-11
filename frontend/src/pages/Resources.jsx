import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  Search,
  Grid2X2,
  Users,
  MapPin,
  ArrowRight,
  ArrowUpDown,
  BookOpen,
  Wifi,
  Monitor,
  Volume2,
  Wind,
  Presentation,
  Gamepad2,
  Trophy,
  Video,
  Mic,
  CircleDot,
} from "lucide-react";

import { apiFetch } from "../utils/api";
import { RESOURCE_CATEGORIES } from "../utils/constants";
import Loading from "../components/ui/Loading";
import EmptyState from "../components/ui/EmptyState";

// Category অনুযায়ী resource image
const CATEGORY_IMAGE = {
  "Computer Lab": "/images/computer-lab.jpg",
  "Seminar Room": "/images/seminar-room.jpg",
  Auditorium: "/images/auditorium.jpg",
  "Conference Room": "/images/conference-room.jpg",
  "Sports Field": "/images/sports-field.jpg",
  "Meeting Room": "/images/meeting-room.jpg",
  "Indoor Games Room": "/images/indoor-games.jpg",
};

// Category badge color
const CATEGORY_BADGE = {
  "Computer Lab": "bg-blue-600",
  "Seminar Room": "bg-indigo-600",
  Auditorium: "bg-orange-500",
  "Conference Room": "bg-cyan-600",
  "Sports Field": "bg-emerald-600",
  "Meeting Room": "bg-teal-600",
  "Indoor Games Room": "bg-emerald-600",
};

// Resource card-এর default serial
const RESOURCE_DISPLAY_ORDER = {
  Auditorium: 1,
  "Conference Room": 2,
  "Seminar Room 1": 3,
  "Seminar Room 2": 4,
  "Meeting Room": 5,
  "Computer Lab 1": 6,
  "Computer Lab 2": 7,
  "Sports Field": 8,
  "Indoor Games Room": 9,
};

// Facility অনুযায়ী icon
const facilityIcon = (text) => {
  const value = text.toLowerCase();

  if (
    value.includes("wifi") ||
    value.includes("wi-fi") ||
    value.includes("internet")
  ) {
    return Wifi;
  }

  if (
    value.includes("pc") ||
    value.includes("computer") ||
    value.includes("monitor")
  ) {
    return Monitor;
  }

  if (
    value.includes("sound") ||
    value.includes("speaker") ||
    value.includes("audio")
  ) {
    return Volume2;
  }

  if (value.includes("ac") || value.includes("air")) {
    return Wind;
  }

  if (
    value.includes("projector") ||
    value.includes("board") ||
    value.includes("screen")
  ) {
    return Presentation;
  }

  if (
    value.includes("game") ||
    value.includes("chess") ||
    value.includes("carrom") ||
    value.includes("tennis")
  ) {
    return Gamepad2;
  }

  if (
    value.includes("field") ||
    value.includes("sport") ||
    value.includes("court")
  ) {
    return Trophy;
  }

  if (value.includes("camera") || value.includes("video")) {
    return Video;
  }

  if (value.includes("mic")) {
    return Mic;
  }

  return CircleDot;
};

// Facilities array অথবা comma-separated string হতে পারে
const toFacilityList = (facilities) => {
  if (Array.isArray(facilities)) {
    return facilities;
  }

  if (typeof facilities === "string") {
    return facilities
      .split(",")
      .map((facility) => facility.trim())
      .filter(Boolean);
  }

  return [];
};

const Resources = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";

  const [capacity, setCapacity] = useState("any");
  const [status, setStatus] = useState("any");
  const [sort, setSort] = useState("default");

  useEffect(() => {
    setLoading(true);

    const query = new URLSearchParams();

    if (search) {
      query.set("search", search);
    }

    if (category) {
      query.set("category", category);
    }

    apiFetch(`/resources?${query.toString()}`)
      .then((response) => response.json())
      .then((data) => {
        setResources(data?.resources || []);
      })
      .catch(() => {
        setResources([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [search, category]);

  // Filter এবং sort করার পরে যেসব resource দেখানো হবে
  const visible = useMemo(() => {
    let list = [...resources];

    // Status filter
    if (status !== "any") {
      list = list.filter((resource) => resource.status === status);
    }

    // Capacity filter
    if (capacity !== "any") {
      list = list.filter((resource) => {
        const resourceCapacity = resource.capacity || 0;

        if (capacity === "s") {
          return resourceCapacity <= 20;
        }

        if (capacity === "m") {
          return resourceCapacity > 20 && resourceCapacity <= 50;
        }

        if (capacity === "l") {
          return resourceCapacity > 50;
        }

        return true;
      });
    }

    // Selected sorting
    if (sort === "name") {
      list.sort((firstResource, secondResource) =>
        firstResource.name.localeCompare(secondResource.name)
      );
    } else if (sort === "capacity") {
      list.sort(
        (firstResource, secondResource) =>
          (secondResource.capacity || 0) -
          (firstResource.capacity || 0)
      );
    } else {
      // তোমার নির্ধারিত default resource order
      list.sort((firstResource, secondResource) => {
        const firstOrder =
          RESOURCE_DISPLAY_ORDER[firstResource.name] ?? 999;

        const secondOrder =
          RESOURCE_DISPLAY_ORDER[secondResource.name] ?? 999;

        // নতুন বা order-এ না থাকা resource শেষে alphabetically দেখাবে
        if (firstOrder === secondOrder) {
          return firstResource.name.localeCompare(secondResource.name);
        }

        return firstOrder - secondOrder;
      });
    }

    return list;
  }, [resources, capacity, status, sort]);

  const handleSearch = (event) => {
    event.preventDefault();

    const value = event.currentTarget.search.value.trim();
    const nextParams = new URLSearchParams(searchParams);

    if (value) {
      nextParams.set("search", value);
    } else {
      nextParams.delete("search");
    }

    setSearchParams(nextParams);
  };

  const handleCategory = (event) => {
    const value = event.target.value;
    const nextParams = new URLSearchParams(searchParams);

    if (value) {
      nextParams.set("category", value);
    } else {
      nextParams.delete("category");
    }

    setSearchParams(nextParams);
  };

  const submitSearchForm = () => {
    const searchInput = document.querySelector(
      'form input[name="search"]'
    );

    if (searchInput?.form) {
      searchInput.form.requestSubmit();
    }
  };

  return (
    <div className="flex flex-col gap-6 font-['Times_New_Roman'] text-slate-900">
      {/* Hero banner */}
      <section className="relative left-1/2 right-1/2 -mt-8 -ml-[50vw] -mr-[50vw] w-screen overflow-hidden py-10">
        <img
          src="/images/welcome-bg.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-white/25" />

        <div className="relative mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-6 px-4 sm:px-6">
          <div className="max-w-3xl">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
              <BookOpen className="h-5 w-5" />
              Explore our campus spaces
            </div>

            <h1 className="text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">
              Find the right space for every campus moment
            </h1>

            <p className="mt-3 flex items-center gap-2 font-semibold text-slate-700">
              <Grid2X2 className="h-5 w-5 text-blue-600" />
              {resources.length} resources available
            </p>
          </div>
        </div>
      </section>

      {/* Search and filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <form
            onSubmit={handleSearch}
            className="flex flex-1 items-center gap-2"
          >
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-300 px-3">
              <Search className="h-5 w-5 text-slate-400" />

              <input
                type="text"
                name="search"
                defaultValue={search}
                placeholder="Search resources, rooms or keywords..."
                className="h-11 w-full bg-transparent text-slate-800 outline-none"
              />
            </div>
          </form>

          {/* Category filter */}
          <select
            value={category}
            onChange={handleCategory}
            className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-slate-800 outline-none focus:border-cyan-500"
          >
            <option value="">All Categories</option>

            {RESOURCE_CATEGORIES.map((resourceCategory) => (
              <option
                key={resourceCategory}
                value={resourceCategory}
              >
                {resourceCategory}
              </option>
            ))}
          </select>

          {/* Capacity filter */}
          <select
            value={capacity}
            onChange={(event) => setCapacity(event.target.value)}
            className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-slate-800 outline-none focus:border-cyan-500"
          >
            <option value="any">Any Capacity</option>
            <option value="s">Up to 20</option>
            <option value="m">21 – 50</option>
            <option value="l">Over 50</option>
          </select>

          {/* Status filter */}
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-slate-800 outline-none focus:border-cyan-500"
          >
            <option value="any">Any Status</option>
            <option value="Available">Available</option>
            <option value="Unavailable">Unavailable</option>
            <option value="Maintenance">Maintenance</option>
          </select>

          <button
            type="button"
            onClick={submitSearchForm}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 font-semibold text-white transition hover:bg-blue-700"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
        </div>
      </section>

      {/* Resource count and sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold text-slate-700">
          Showing {visible.length} resource
          {visible.length === 1 ? "" : "s"}
        </p>

        <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2">
          <ArrowUpDown className="h-4 w-4 text-slate-500" />

          <span className="text-sm font-semibold text-slate-600">
            Sort by
          </span>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="bg-transparent text-sm font-semibold text-slate-800 outline-none"
          >
            <option value="default">Default Order</option>
            <option value="name">Name (A–Z)</option>
            <option value="capacity">
              Capacity (high→low)
            </option>
          </select>
        </div>
      </div>

      {/* Resource cards */}
      {loading ? (
        <Loading label="Loading resources..." />
      ) : visible.length === 0 ? (
        <EmptyState
          title="No resources found"
          message="Try a different search term, category or filter."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((resource) => {
            const facilities = toFacilityList(
              resource.facilities
            ).slice(0, 4);

            return (
              <article
                key={resource._id}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Resource image */}
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={
                      CATEGORY_IMAGE[resource.category] ||
                      "/images/hero-bg.png"
                    }
                    alt={resource.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />

                  {/* Category badge */}
                  <span
                    className={`absolute left-3 top-3 rounded-lg px-3 py-1 text-xs font-semibold text-white shadow ${
                      CATEGORY_BADGE[resource.category] ||
                      "bg-blue-600"
                    }`}
                  >
                    {resource.category}
                  </span>

                  {/* Status badge */}
                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold shadow ${
                      resource.status === "Available"
                        ? "bg-emerald-500 text-white"
                        : "bg-white text-slate-700"
                    }`}
                  >
                    {resource.status}
                  </span>
                </div>

                {/* Card content */}
                <div className="flex flex-col gap-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900">
                      {resource.name}
                    </h3>

                    <span className="flex items-center gap-1 text-sm font-semibold text-slate-600">
                      <Users className="h-4 w-4 text-blue-600" />
                      {resource.capacity}
                    </span>
                  </div>

                  <p className="flex items-center gap-1 text-sm text-slate-500">
                    <MapPin className="h-4 w-4 shrink-0 text-blue-600" />

                    <span>
                      {resource.location || "Campus location"}
                    </span>
                  </p>

                  {/* Facilities */}
                  {facilities.length > 0 ? (
                    <div className="flex flex-wrap gap-3 text-slate-500">
                      {facilities.map((facility, index) => {
                        const FacilityIcon =
                          facilityIcon(facility);

                        return (
                          <span
                            key={`${facility}-${index}`}
                            title={facility}
                          >
                            <FacilityIcon className="h-4 w-4" />
                          </span>
                        );
                      })}
                    </div>
                  ) : null}

                  {resource.description ? (
                    <p className="line-clamp-2 text-sm text-slate-500">
                      {resource.description}
                    </p>
                  ) : null}

                  <div className="mt-1 flex justify-end">
                    <Link
                      to={`/resources/${resource._id}`}
                      className="flex items-center gap-2 rounded-lg border border-blue-500 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-500 hover:text-white"
                    >
                      View details
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Resources;