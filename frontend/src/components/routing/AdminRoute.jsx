import { Navigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import Loading from "../ui/Loading";

// Wraps admin-only pages. A logged-in non-admin is sent to the home page;
// a guest is sent to login. The backend also enforces this with adminOnly,
// so this is a UX guard on top of real server-side protection.
const AdminRoute = ({ children }) => {
  const { isLoggedIn, isAdmin, loading } = useAuth();

  if (loading) {
    return <Loading label="Checking your session..." />;
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;
