import { Link } from "react-router";
import {
  CalendarCheck,
  LayoutDashboard,
  Boxes,
  ClipboardList,
  Users,
  BarChart3,
  ShieldCheck,
} from "lucide-react";

// Admin panel links, shown in one row.
const columnOne = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/resources", label: "Manage Resources", icon: Boxes },
  { to: "/admin/bookings", label: "Manage Bookings", icon: ClipboardList },
];

const columnTwo = [
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/report", label: "Usage Report", icon: BarChart3 },
  { to: "/admin/security", label: "Security & Access", icon: ShieldCheck },
];

// Footer used ONLY inside the admin panel (separate from the public Footer).
const AdminFooter = () => {
  const year = new Date().getFullYear();

  // All links in one horizontal row (wraps on small screens).
  const renderRow = (items) => (
    <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 sm:gap-x-8">
      {items.map((item) => {
        const LinkIcon = item.icon;

        return (
          <li key={item.to}>
            <Link
              to={item.to}
              className="flex items-center gap-2 font-semibold text-slate-700 transition hover:text-blue-700"
            >
              <LinkIcon className="h-4 w-4 text-blue-600" />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <footer className="mt-auto border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-8 text-center">
        <div>
          <span className="flex items-center justify-center gap-2 text-lg font-bold text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <CalendarCheck className="h-5 w-5" />
            </span>
            UniReserve Admin Panel
          </span>

        </div>

        {/* One row, six links, centred */}
        <nav className="text-sm">
          {renderRow([...columnOne, ...columnTwo])}
        </nav>
      </div>

      <div className="border-t border-gray-200">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-1 px-4 py-4 text-center text-xs text-slate-500">
          <span>&copy; {year} UniReserve · Admin Panel</span>
          <span>Campus time: Asia/Dhaka (UTC+6)</span>
        </div>
      </div>
    </footer>
  );
};

export default AdminFooter;