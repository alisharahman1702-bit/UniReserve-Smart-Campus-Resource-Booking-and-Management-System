import { Navigate, useLocation } from "react-router";
import { useAuth } from "../../context/AuthContext";
import Loading from "../ui/Loading";

// Wraps pages that require a logged-in user. While the session is still
// being restored we show the spinner; if there is no user we bounce to
// /login and remember where they were trying to go.
const ProtectedRoute = ({ children }) => {
  const { isLoggedIn, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loading label="Checking your session..." />;
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

export default ProtectedRoute;
