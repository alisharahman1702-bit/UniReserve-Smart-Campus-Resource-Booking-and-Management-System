import { createBrowserRouter } from "react-router";

import RootLayout from "./components/layouts/RootLayout";
import ProtectedRoute from "./components/routing/ProtectedRoute";
import AdminRoute from "./components/routing/AdminRoute";

import Home from "./pages/Home";
import Resources from "./pages/Resources";
import ResourceDetails from "./pages/ResourceDetails";
import AvailabilityCheck from "./pages/AvailabilityCheck";
import Register from "./pages/Register";
import Login from "./pages/Login";
import BookingForm from "./pages/BookingForm";
import MyBookings from "./pages/MyBookings";
import BookingDetails from "./pages/BookingDetails";
import Notifications from "./pages/Notifications";
import NotFound from "./pages/NotFound";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminResources from "./pages/admin/AdminResources";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminUsers from "./pages/admin/AdminUsers";
import UsageReport from "./pages/admin/UsageReport";
import AdminSecurity from "./pages/admin/AdminSecurity";

// All routes live inside RootLayout so every page shares the Header/Footer.
// Authenticated pages are wrapped in <ProtectedRoute>, admin pages in
// <AdminRoute>. Anything unmatched falls through to the NotFound page.
const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      // ---- public ----
      { index: true, element: <Home /> },
      { path: "resources", element: <Resources /> },
      { path: "resources/:id", element: <ResourceDetails /> },
      { path: "register", element: <Register /> },
      { path: "login", element: <Login /> },

      // ---- logged-in students / teachers / admins ----
      {
        path: "availability",
        element: (
          <ProtectedRoute>
            <AvailabilityCheck />
          </ProtectedRoute>
        ),
      },
      {
        path: "book/:resourceId",
        element: (
          <ProtectedRoute>
            <BookingForm />
          </ProtectedRoute>
        ),
      },
      {
        path: "my-bookings",
        element: (
          <ProtectedRoute>
            <MyBookings />
          </ProtectedRoute>
        ),
      },
      {
        path: "bookings/:id",
        element: (
          <ProtectedRoute>
            <BookingDetails />
          </ProtectedRoute>
        ),
      },
      {
        path: "notifications",
        element: (
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        ),
      },

      // ---- admin only ----
      {
        path: "admin",
        element: (
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        ),
      },
      {
        path: "admin/resources",
        element: (
          <AdminRoute>
            <AdminResources />
          </AdminRoute>
        ),
      },
      {
        path: "admin/bookings",
        element: (
          <AdminRoute>
            <AdminBookings />
          </AdminRoute>
        ),
      },
      {
        path: "admin/users",
        element: (
          <AdminRoute>
            <AdminUsers />
          </AdminRoute>
        ),
      },
      {
        path: "admin/report",
        element: (
          <AdminRoute>
            <UsageReport />
          </AdminRoute>
        ),
      },
      {
        path: "admin/security",
        element: (
          <AdminRoute>
            <AdminSecurity />
          </AdminRoute>
        ),
      },

      // ---- catch-all ----
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default router;