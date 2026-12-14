import { Navigate } from "react-router-dom";
import Loader from "@/components/common/Loader.jsx";
import { useAuth } from "@/hooks/useAuth.js";

export default function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loader className="loader--page" label="Loading..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
