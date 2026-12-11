import { useEffect, useMemo, useState } from "react";
import { Users, UserRound, GraduationCap, Search, ArrowUpDown } from "lucide-react";

import { apiFetch } from "../../utils/api";
import Loading from "../../components/ui/Loading";
import EmptyState from "../../components/ui/EmptyState";

// Two-letter initials from a full name
const initials = (name = "") =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("");

// Background colour for the avatar circle, based on the first letter
const avatarColor = (name = "") => {
  const colors = [
    "bg-blue-500", "bg-cyan-500", "bg-emerald-500",
    "bg-violet-500", "bg-orange-500", "bg-teal-500",
    "bg-pink-500", "bg-indigo-500",
  ];
  const idx = (name.charCodeAt(0) || 0) % colors.length;
  return colors[idx];
};

const roleBadge = (role) => {
  if (role === "admin") return "bg-blue-100 text-blue-700 border-blue-200";
  if (role === "teacher") return "bg-cyan-100 text-cyan-700 border-cyan-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [sortField, setSortField] = useState("joined");

  useEffect(() => {
    apiFetch("/admin/users")
      .then((res) => res.json())
      .then((data) => setUsers(data?.users || []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

  const totals = useMemo(() => ({
    total: users.length,
    students: users.filter((u) => u.role === "student").length,
    teachers: users.filter((u) => u.role === "teacher").length,
    admins: users.filter((u) => u.role === "admin").length,
  }), [users]);

  const visible = useMemo(() => {
    const needle = q.toLowerCase();
    let list = users.filter((u) => {
      const matchQ = !needle ||
        (u.name || "").toLowerCase().includes(needle) ||
        (u.email || "").toLowerCase().includes(needle);
      const matchRole = roleFilter === "All Roles" || u.role === roleFilter.toLowerCase();
      return matchQ && matchRole;
    });
    list = [...list].sort((a, b) => {
      if (sortField === "name") return (a.name || "").localeCompare(b.name || "");
      if (sortField === "role") return (a.role || "").localeCompare(b.role || "");
      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    });
    return list;
  }, [users, q, roleFilter, sortField]);

  if (loading) return <Loading label="Loading users..." />;

  const studentPct = totals.total ? Math.round((totals.students / totals.total) * 100) : 0;
  const teacherPct = totals.total ? Math.round((totals.teachers / totals.total) * 100) : 0;
  const adminPct   = totals.total ? Math.round((totals.admins  / totals.total) * 100) : 0;

  return (
    <div className="flex flex-col gap-5 font-['Times_New_Roman'] text-slate-900">

      {/* ===== Hero card with welcome-bg inside (not full-width) ===== */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-100 shadow-sm">
        {/* wave image inside the card */}
        <img
          src="/images/welcome-bg.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-white/55" />

        <div className="relative flex flex-wrap items-center justify-between gap-6 p-6 sm:p-8">
          {/* left: icon + title */}
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500 text-white shadow-md">
              <Users className="h-8 w-8" />
            </span>
            <div>
              <h1 className="text-3xl font-bold text-[#08285c] sm:text-4xl">Users</h1>
              <p className="mt-1 text-base text-slate-600">
                Everyone registered on UniReserve.
              </p>
            </div>
          </div>

          {/* right: search + role filter */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white/80 px-3 py-2 backdrop-blur-sm">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search users by name or email..."
                className="w-52 bg-transparent text-sm text-slate-700 outline-none"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-10 rounded-lg border border-slate-300 bg-white/80 px-3 text-sm font-medium text-slate-700 outline-none backdrop-blur-sm"
            >
              <option>All Roles</option>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
      </section>

      {/* ===== Stat cards ===== */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <Users className="h-7 w-7" />
          </span>
          <div>
            <p className="text-sm text-slate-500">Total Users</p>
            <p className="text-3xl font-bold text-[#08285c]">{totals.total}</p>
            <p className="text-xs text-slate-400">Everyone registered on UniReserve.</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cyan-100 text-cyan-600">
            <GraduationCap className="h-7 w-7" />
          </span>
          <div>
            <p className="text-sm text-slate-500">Students</p>
            <p className="text-3xl font-bold text-[#08285c]">{totals.students}</p>
            <p className="text-xs text-slate-400">
              {studentPct}% of all users
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <UserRound className="h-7 w-7" />
          </span>
          <div>
            <p className="text-sm text-slate-500">Teachers / Admins</p>
            <p className="text-3xl font-bold text-[#08285c]">
              {totals.teachers + totals.admins}
            </p>
            <p className="text-xs text-slate-400">
              {totals.total ? Math.round(((totals.teachers + totals.admins) / totals.total) * 100) : 0}% of all users
            </p>
          </div>
        </div>
      </section>

      {/* ===== Table ===== */}
      {visible.length === 0 ? (
        <EmptyState title="No users found" message="Try a different search or role filter." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-blue-100 bg-white shadow-sm">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-200">
                {[
                  { label: "Name", field: "name" },
                  { label: "Email", field: null },
                  { label: "Role", field: "role" },
                  { label: "Joined", field: "joined" },
                  { label: "Status", field: null },
                ].map(({ label, field }) => (
                  <th
                    key={label}
                    className="px-5 py-4 font-bold text-slate-700"
                    onClick={field ? () => setSortField(field) : undefined}
                    style={field ? { cursor: "pointer" } : {}}
                  >
                    <span className="flex items-center gap-1">
                      {label}
                      {field ? <ArrowUpDown className="h-3 w-3 text-slate-400" /> : null}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((user) => (
                <tr
                  key={user._id}
                  className="border-b border-slate-100 transition last:border-0 hover:bg-cyan-50/40"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${avatarColor(user.name)}`}
                      >
                        {initials(user.name)}
                      </span>
                      <span className="font-semibold text-slate-900">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{user.email}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold capitalize ${roleBadge(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString("en-GB", {
                          day: "2-digit", month: "short", year: "numeric",
                        })
                      : "—"}
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ===== User Distribution bar ===== */}
      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <ArrowUpDown className="h-5 w-5" />
          </span>
          <div>
            <p className="font-bold text-slate-900">User Distribution</p>
            <p className="text-sm text-slate-500">Breakdown of users by role.</p>
          </div>
        </div>

        {/* distribution bar */}
        <div className="flex h-5 w-full overflow-hidden rounded-full">
          <div
            className="bg-slate-400 transition-all duration-500"
            style={{ width: `${studentPct}%` }}
            title={`Students ${studentPct}%`}
          />
          <div
            className="bg-cyan-500 transition-all duration-500"
            style={{ width: `${teacherPct}%` }}
            title={`Teachers ${teacherPct}%`}
          />
          <div
            className="bg-blue-600 transition-all duration-500"
            style={{ width: `${adminPct}%` }}
            title={`Admins ${adminPct}%`}
          />
        </div>

        {/* legend */}
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-slate-400" /> Students {studentPct}%
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-cyan-500" /> Teachers {teacherPct}%
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-blue-600" /> Admins {adminPct}%
          </span>
        </div>
      </section>
    </div>
  );
};

export default AdminUsers;