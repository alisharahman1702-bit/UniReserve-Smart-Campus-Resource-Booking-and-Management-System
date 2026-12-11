import { useEffect, useMemo, useState } from "react";
import {
  Plus, Pencil, Archive, X, Search, RotateCcw,
  Layers3, CheckCircle2, Wrench,
} from "lucide-react";

import { apiFetch } from "../../utils/api";
import {
  RESOURCE_CATEGORIES,
  RESOURCE_STATUS,
} from "../../utils/constants";

import Loading from "../../components/ui/Loading";
import EmptyState from "../../components/ui/EmptyState";
import StatusBadge from "../../components/ui/StatusBadge";

const AdminResources = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [locationFilter, setLocationFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  const load = () => {
    setLoading(true);
    apiFetch("/resources")
      .then((res) => res.json())
      .then((data) => setResources(data?.resources || []))
      .catch(() => setResources([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setError("");
    setShowForm(true);
  };

  const openEdit = (resource) => {
    setEditing(resource);
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    const form = e.target;

    const payload = {
      name: form.name.value.trim(),
      category: form.category.value,
      location: form.location.value.trim(),
      capacity: Number(form.capacity.value),
      description: form.description.value.trim(),
      facilities: form.facilities.value
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean),
      status: form.status.value,
    };

    const isEdit = Boolean(editing);

    apiFetch(isEdit ? `/resources/${editing._id}` : "/resources", {
      method: isEdit ? "PUT" : "POST",
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) {
          closeForm();
          load();
        } else {
          setError(data?.message || "Could not save resource.");
        }
      })
      .catch(() => setError("Could not reach the server."))
      .finally(() => setSaving(false));
  };

  const handleArchive = (resource) => {
    if (
      !window.confirm(
        `Archive "${resource.name}"? It will be hidden but its booking history is kept.`
      )
    )
      return;

    apiFetch(`/resources/${resource._id}`, { method: "DELETE" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) load();
      })
      .catch(() => {});
  };

  const normalizedStatus = (value = "") => value.toLowerCase().trim();

  const totals = useMemo(
    () => ({
      total: resources.length,
      available: resources.filter(
        (r) => normalizedStatus(r.status) === "available"
      ).length,
      maintenance: resources.filter((r) =>
        normalizedStatus(r.status).includes("maintenance")
      ).length,
      archived: resources.filter((r) =>
        normalizedStatus(r.status).includes("archived")
      ).length,
    }),
    [resources]
  );

  const locations = useMemo(
    () =>
      [...new Set(resources.map((r) => r.location).filter(Boolean))].sort(
        (a, b) => a.localeCompare(b)
      ),
    [resources]
  );

  const filteredResources = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = resources.filter((r) => {
      const matchesSearch =
        !query ||
        r.name?.toLowerCase().includes(query) ||
        r.category?.toLowerCase().includes(query) ||
        r.location?.toLowerCase().includes(query);

      return (
        matchesSearch &&
        (categoryFilter === "All" || r.category === categoryFilter) &&
        (statusFilter === "All" || r.status === statusFilter) &&
        (locationFilter === "All" || r.location === locationFilter)
      );
    });

    return [...result].sort((a, b) => {
      if (sortBy === "name-asc")
        return (a.name || "").localeCompare(b.name || "");

      if (sortBy === "name-desc")
        return (b.name || "").localeCompare(a.name || "");

      if (sortBy === "capacity-high")
        return Number(b.capacity) - Number(a.capacity);

      if (sortBy === "capacity-low")
        return Number(a.capacity) - Number(b.capacity);

      return (
        new Date(b.updatedAt || b.createdAt || 0) -
        new Date(a.updatedAt || a.createdAt || 0)
      );
    });
  }, [
    resources,
    search,
    categoryFilter,
    statusFilter,
    locationFilter,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("All");
    setStatusFilter("All");
    setLocationFilter("All");
    setSortBy("newest");
  };

  const summaryCards = [
    {
      label: "Total resources",
      value: totals.total,
      note: "Campus resources",
      icon: Layers3,
      color: "bg-blue-100 text-blue-700",
    },
    {
      label: "Available",
      value: totals.available,
      note: totals.total
        ? `${Math.round((totals.available / totals.total) * 100)}% of total`
        : "0%",
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      label: "In maintenance",
      value: totals.maintenance,
      note: totals.total
        ? `${Math.round((totals.maintenance / totals.total) * 100)}% of total`
        : "0%",
      icon: Wrench,
      color: "bg-orange-100 text-orange-600",
    },
    {
      label: "Archived",
      value: totals.archived,
      note: totals.total
        ? `${Math.round((totals.archived / totals.total) * 100)}% of total`
        : "0%",
      icon: Archive,
      color: "bg-slate-200 text-slate-600",
    },
  ];

  return (
    <div className="flex flex-col gap-5 font-['Times_New_Roman'] text-slate-900">
      {/* ===== Full-width hero (same as Resources page) ===== */}
      <section className="relative -mt-8 left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen overflow-hidden py-10">
        <img
          src="/images/welcome-bg.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-white/25" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
                Resources management
              </p>

              <h1 className="mt-1 text-3xl font-bold text-[#08285c] sm:text-4xl">
                Manage Resources
              </h1>
            </div>

            <div className="flex flex-col items-end gap-2">
              <button
                type="button"
                onClick={openAdd}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 via-cyan-600 to-emerald-500 px-7 py-3 font-semibold text-white shadow-lg shadow-cyan-200/70 transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                <Plus className="h-5 w-5" /> Add resource
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Summary cards ===== */}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm"
            >
              <span
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${card.color}`}
              >
                <Icon className="h-7 w-7" />
              </span>

              <div>
                <p className="text-sm text-slate-500">{card.label}</p>

                <div className="flex items-end gap-3">
                  <p className="text-3xl font-bold text-[#08285c]">
                    {card.value}
                  </p>

                  <p className="pb-1 text-xs text-slate-500">
                    {card.note}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* ===== Filter bar ===== */}
      <section className="grid gap-3 rounded-2xl border border-blue-100 bg-white p-3 shadow-sm md:grid-cols-2 xl:grid-cols-[1.35fr_0.8fr_0.8fr_0.9fr_1fr_auto]">
        <label className="flex h-11 items-center gap-2 rounded-lg border border-slate-300 px-3 focus-within:border-blue-500">
          <Search className="h-4 w-4 text-slate-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm outline-none"
            placeholder="Search resources, e.g. room name..."
          />
        </label>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="All">All categories</option>

          {RESOURCE_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="All">All status</option>

          {RESOURCE_STATUS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="All">All locations</option>

          {locations.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="newest">Last updated (newest)</option>
          <option value="name-asc">Name (A–Z)</option>
          <option value="name-desc">Name (Z–A)</option>
          <option value="capacity-high">Capacity (high–low)</option>
          <option value="capacity-low">Capacity (low–high)</option>
        </select>

        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-blue-500 px-4 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
        >
          <RotateCcw className="h-4 w-4" /> Reset
        </button>
      </section>

      {/* ===== Table ===== */}
      {loading ? (
        <Loading label="Loading resources..." />
      ) : resources.length === 0 ? (
        <EmptyState
          title="No resources yet"
          message="Add your first resource."
        />
      ) : filteredResources.length === 0 ? (
        <EmptyState
          title="No matching resources"
          message="Try changing or resetting the filters."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-blue-100 bg-white shadow-sm">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-slate-100/90">
              <tr className="border-b border-slate-200 text-sm font-bold text-[#08285c]">
                <th className="px-5 py-4">Name</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Location</th>
                <th className="px-5 py-4">Capacity</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredResources.map((resource) => (
                <tr
                  key={resource._id}
                  className="border-b border-slate-100 text-sm text-slate-700 transition last:border-0 hover:bg-cyan-50/40"
                >
                  <td className="px-5 py-4 font-bold text-[#08285c]">
                    {resource.name}
                  </td>

                  <td className="px-5 py-4">{resource.category}</td>

                  <td className="px-5 py-4">
                    {resource.location || "—"}
                  </td>

                  <td className="px-5 py-4 font-medium">
                    {resource.capacity}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge
                      status={resource.status}
                      kind="resource"
                    />
                  </td>

                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(resource)}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 font-semibold text-blue-700 hover:bg-blue-100"
                      >
                        <Pencil className="h-4 w-4" /> Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleArchive(resource)}
                        className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-2 font-semibold text-orange-700 hover:bg-orange-100"
                      >
                        <Archive className="h-4 w-4" /> Archive
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ===== Add / Edit modal ===== */}
      {showForm ? (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-lg rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">
                {editing ? "Edit resource" : "Add resource"}
              </h3>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close form"
                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error ? (
              <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
                {error}
              </div>
            ) : null}

            <form
              onSubmit={handleSubmit}
              className="mt-4 flex flex-col gap-3"
            >
              <fieldset className="fieldset">
                <label
                  className="label font-semibold text-slate-700"
                  htmlFor="name"
                >
                  Name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  defaultValue={editing?.name || ""}
                  className="input input-bordered w-full border-slate-300 bg-white text-slate-900 focus:border-cyan-500"
                  placeholder="Enter resource name"
                />
              </fieldset>

              <fieldset className="fieldset">
                <label
                  className="label font-semibold text-slate-700"
                  htmlFor="category"
                >
                  Category
                </label>

                <select
                  id="category"
                  name="category"
                  required
                  defaultValue={editing?.category || ""}
                  className="select select-bordered w-full border-slate-300 bg-white text-slate-900 focus:border-cyan-500"
                >
                  <option value="" disabled>
                    Select a category
                  </option>

                  {RESOURCE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </fieldset>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <fieldset className="fieldset">
                  <label
                    className="label font-semibold text-slate-700"
                    htmlFor="location"
                  >
                    Location
                  </label>

                  <input
                    id="location"
                    name="location"
                    type="text"
                    defaultValue={editing?.location || ""}
                    className="input input-bordered w-full border-slate-300 bg-white text-slate-900 focus:border-cyan-500"
                    placeholder="Building and room"
                  />
                </fieldset>

                <fieldset className="fieldset">
                  <label
                    className="label font-semibold text-slate-700"
                    htmlFor="capacity"
                  >
                    Capacity
                  </label>

                  <input
                    id="capacity"
                    name="capacity"
                    type="number"
                    min={1}
                    required
                    defaultValue={editing?.capacity || 1}
                    className="input input-bordered w-full border-slate-300 bg-white text-slate-900 focus:border-cyan-500"
                  />
                </fieldset>
              </div>

              <fieldset className="fieldset">
                <label
                  className="label font-semibold text-slate-700"
                  htmlFor="status"
                >
                  Status
                </label>

                <select
                  id="status"
                  name="status"
                  defaultValue={editing?.status || "Available"}
                  className="select select-bordered w-full border-slate-300 bg-white text-slate-900 focus:border-cyan-500"
                >
                  {RESOURCE_STATUS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </fieldset>

              <fieldset className="fieldset">
                <label
                  className="label font-semibold text-slate-700"
                  htmlFor="facilities"
                >
                  Facilities (comma separated)
                </label>

                <input
                  id="facilities"
                  name="facilities"
                  type="text"
                  defaultValue={
                    Array.isArray(editing?.facilities)
                      ? editing.facilities.join(", ")
                      : editing?.facilities || ""
                  }
                  className="input input-bordered w-full border-slate-300 bg-white text-slate-900 focus:border-cyan-500"
                  placeholder="Projector, AC, Whiteboard"
                />
              </fieldset>

              <fieldset className="fieldset">
                <label
                  className="label font-semibold text-slate-700"
                  htmlFor="description"
                >
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  defaultValue={editing?.description || ""}
                  className="textarea textarea-bordered w-full border-slate-300 bg-white text-slate-900 focus:border-cyan-500"
                  placeholder="Write a short resource description"
                />
              </fieldset>

              <div className="modal-action mt-4">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-gradient-to-r from-blue-700 via-cyan-600 to-emerald-500 px-5 py-2.5 font-semibold text-white shadow-md shadow-cyan-200 transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editing
                    ? "Save changes"
                    : "Create resource"}
                </button>
              </div>
            </form>
          </div>

          <form method="dialog" className="modal-backdrop">
            <button type="button" onClick={closeForm}>
              Close
            </button>
          </form>
        </dialog>
      ) : null}
    </div>
  );
};

export default AdminResources;