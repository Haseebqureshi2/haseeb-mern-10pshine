import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    // ✅ If no token, redirect to login
    return <Navigate to="/" replace />;
  }

  // ✅ Otherwise, render the child component
  return children;
};

export default ProtectedRoute;
