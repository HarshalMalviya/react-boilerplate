import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <h1 className="text-5xl font-bold text-gray-900">404</h1>
      <p className="text-gray-600">The page you're looking for doesn't exist.</p>
      <Link to="/" className="text-primary-600 hover:underline">
        Go back home
      </Link>
    </div>
  );
};

export default NotFound;
