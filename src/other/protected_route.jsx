import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./../file_path";

export default function ProtectedRoute({ allowedRoles=[], children }) {
  const { user } = useAuth();

  // ✅ While checking token, show nothing or a loader
  if (!user) return <div>Loading...</div>;

  // ✅ Not logged in
  if (!user) return <Navigate to="/login" replace />;

  // ✅ Role not allowed
  if (!allowedRoles.includes(user.role)) return <Navigate to="/login" replace />;

  return children;
}
