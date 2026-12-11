import { CalendarCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AdminFooter from "./AdminFooter";

// Shows the admin footer for admins, and the normal footer for everyone else.
const Footer = () => {
  const { isAdmin } = useAuth();
  const year = new Date().getFullYear();

  if (isAdmin) return <AdminFooter />;

  return (
    <footer className="mt-auto border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-1 px-4 py-6 text-center text-sm text-gray-500">
        <span className="flex items-center gap-2 font-semibold text-gray-700">
          <CalendarCheck className="h-4 w-4 text-blue-600" />
          UniReserve – Smart Campus Resource Booking &amp; Management System
        </span>
        <span>
          Campus time: Asia/Dhaka (UTC+6). Book today or up to 4 days ahead.
        </span>
        <span>
          &copy; {year} UniReserve. Built for the React internship project.
        </span>
      </div>
    </footer>
  );
};

export default Footer;