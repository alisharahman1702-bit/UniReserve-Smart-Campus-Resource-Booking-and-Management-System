import { Link, NavLink, useNavigate } from "react-router";
import {
  CalendarCheck,
  Menu,
  LogOut,
  UserRound,
  LogIn,
  UserPlus,
  ChevronDown,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Header = () => {
  const { user, isLoggedIn, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Desktop navigation link
  const desktopLinkClass = ({ isActive }) =>
    `
      rounded-lg px-4 py-2 text-sm font-semibold
      transition duration-300
      ${
        isActive
          ? "bg-cyan-50 text-blue-700 shadow-sm"
          : "text-slate-700 hover:bg-cyan-50 hover:text-blue-700"
      }
    `;

  // Mobile navigation link
  const mobileLinkClass = ({ isActive }) =>
    `
      block rounded-lg px-4 py-3 font-semibold
      transition duration-300
      ${
        isActive
          ? "bg-cyan-50 text-blue-700"
          : "text-slate-700 hover:bg-cyan-50 hover:text-blue-700"
      }
    `;

  const renderPublicLinks = (mobile = false) =>
    isAdmin ? null : (
    <>
      <li>
        <NavLink
          to="/"
          className={mobile ? mobileLinkClass : desktopLinkClass}
        >
          Home
        </NavLink>
      </li>

      <li>
        <NavLink
          to="/resources"
          className={mobile ? mobileLinkClass : desktopLinkClass}
        >
          Resources
        </NavLink>
      </li>

      <li>
        <NavLink
          to="/availability"
          className={mobile ? mobileLinkClass : desktopLinkClass}
        >
          Check Availability
        </NavLink>
      </li>
    </>
    );

  const renderUserLinks = (mobile = false) =>
    isLoggedIn && !isAdmin ? (
      <>
        <li>
          <NavLink
            to="/my-bookings"
            className={mobile ? mobileLinkClass : desktopLinkClass}
          >
            My Bookings
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/notifications"
            className={mobile ? mobileLinkClass : desktopLinkClass}
          >
            Notifications
          </NavLink>
        </li>
      </>
    ) : null;

  // Admin's three main pages, shown directly in the navbar.
  // "end" on Dashboard stops it from looking active on every /admin/... page.
  const renderAdminMainLinks = (mobile = false) =>
    isAdmin ? (
      <>
        <li>
          <NavLink
            to="/admin"
            end
            className={mobile ? mobileLinkClass : desktopLinkClass}
          >
            Dashboard
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/admin/resources"
            className={mobile ? mobileLinkClass : desktopLinkClass}
          >
            Manage Resources
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/admin/bookings"
            className={mobile ? mobileLinkClass : desktopLinkClass}
          >
            Manage Bookings
          </NavLink>
        </li>
      </>
    ) : null;

  const renderAdminLinks = (mobile = false) =>
    isAdmin ? (
      <li className="relative">
        <details className="group">
          <summary
            className={`
              flex cursor-pointer list-none items-center gap-1
              rounded-lg px-4 font-semibold text-slate-700
              transition duration-300
              hover:bg-cyan-50 hover:text-blue-700
              ${mobile ? "py-3" : "py-2 text-sm"}
            `}
          >
            Admin Panel

            <ChevronDown
              className="
                h-4 w-4 transition duration-300
                group-open:rotate-180
              "
            />
          </summary>

          <ul
            className={`
              z-50 mt-2 w-56 rounded-xl
              border border-cyan-100 bg-white
              p-2 shadow-xl
              ${
                mobile
                  ? "relative"
                  : "absolute left-0 top-full"
              }
            `}
          >
            <li>
              <NavLink
                to="/admin/users"
                className={mobileLinkClass}
              >
                Users
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/admin/report"
                className={mobileLinkClass}
              >
                Usage Report
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/admin/security"
                className={mobileLinkClass}
              >
                Security &amp; Access
              </NavLink>
            </li>
          </ul>
        </details>
      </li>
    ) : null;

  return (
    <header
      className="
        navbar sticky top-0 z-50 min-h-[72px]
        border-b border-cyan-100
        bg-white/95 px-4 shadow-sm
        backdrop-blur-md sm:px-8
        font-['Times_New_Roman']
      "
    >
      {/* Left section */}
      <div className="navbar-start">
        {/* Mobile menu */}
        <div className="dropdown">
          <button
            tabIndex={0}
            type="button"
            aria-label="Open navigation menu"
            className="
              btn btn-ghost mr-1 rounded-lg border-0
              text-blue-700 hover:bg-cyan-50 lg:hidden
            "
          >
            <Menu className="h-6 w-6" />
          </button>

          <ul
            tabIndex={0}
            className="
              menu dropdown-content menu-sm z-50
              mt-3 w-64 rounded-2xl
              border border-cyan-100 bg-white
              p-3 shadow-xl
            "
          >
            {renderPublicLinks(true)}
            {renderUserLinks(true)}
            {renderAdminMainLinks(true)}
            {renderAdminLinks(true)}
          </ul>
        </div>

        {/* Logo */}
        <Link
          to="/"
          className="
            flex items-center gap-3 rounded-xl
            px-2 py-2 transition duration-300
          "
        >
          <span
            className="
              flex h-11 w-11 items-center justify-center
              rounded-xl
              bg-gradient-to-br from-blue-700
              via-cyan-500 to-emerald-500
              text-white shadow-md shadow-cyan-200
              transition duration-300 hover:scale-105
            "
          >
            <CalendarCheck className="h-7 w-7" />
          </span>

          <span className="text-2xl font-bold text-slate-900">
            UniReserve
          </span>
        </Link>
      </div>

      {/* Desktop navigation */}
      <nav className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal items-center gap-1 px-1">
          {renderPublicLinks()}
          {renderUserLinks()}
          {renderAdminMainLinks()}
          {renderAdminLinks()}
        </ul>
      </nav>

      {/* Right section */}
      <div className="navbar-end gap-2">
        {isLoggedIn ? (
          <div className="flex items-center gap-3">
            {/* User information */}
            <div
              className="
                hidden items-center gap-2 rounded-full
                border border-emerald-200 bg-emerald-50
                px-4 py-2 text-sm text-emerald-800
                shadow-sm sm:flex
              "
            >
              <UserRound className="h-4 w-4 text-emerald-600" />

              <span className="font-semibold">
                {user?.name} ({user?.role})
              </span>
            </div>

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="
                flex items-center gap-2 rounded-lg
                border-2 border-orange-400 bg-white
                px-4 py-2 text-sm font-semibold
                text-orange-600 transition duration-300
                hover:bg-orange-500 hover:text-white
                hover:shadow-md
              "
            >
              <LogOut className="h-4 w-4" />

              <span className="hidden sm:inline">
                Logout
              </span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {/* Login */}
            <Link
              to="/login"
              className="
                flex items-center gap-2 rounded-lg
                px-4 py-2 font-semibold text-blue-700
                transition duration-300 hover:bg-cyan-50
              "
            >
              <LogIn className="h-4 w-4" />
              <span className="hidden sm:inline">Login</span>
            </Link>

            {/* Register */}
            <Link
              to="/register"
              className="
                flex items-center gap-2 rounded-lg
                bg-gradient-to-r from-blue-700
                via-cyan-600 to-emerald-500
                px-4 py-2 font-semibold text-white
                shadow-md shadow-cyan-200
                transition duration-300
                hover:-translate-y-0.5 hover:shadow-lg
              "
            >
              <UserPlus className="h-4 w-4" />
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;