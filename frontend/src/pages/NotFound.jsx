import { Link } from "react-router";
import { Compass } from "lucide-react";

// Catch-all page for any route that does not exist.
const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
      <Compass className="h-14 w-14 text-blue-600" />
      <h1 className="text-4xl font-bold text-gray-800">404</h1>
      <p className="text-lg text-gray-500">
        The page you are looking for does not exist.
      </p>
      <Link to="/" className="btn btn-primary">
        Go home
      </Link>
    </div>
  );
};

export default NotFound;
