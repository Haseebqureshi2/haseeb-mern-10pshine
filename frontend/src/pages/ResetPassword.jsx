import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../utils/api";

const ResetPassword = () => {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      if (!password.trim()) {
      setError("Password cannot be empty");
      return;
    }
      const res = await api.post(`/auth/reset-password/${token}`, { password });
      setMessage(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-slate-900 to-emerald-800 text-gray-100">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center text-emerald-600 mb-6">
          Reset Your Password
        </h2>
        <form onSubmit={handleSubmit}>
          <label className="block text-gray-700 font-medium mb-1">
            New Password
          </label>
         <input
  type="password"
  className="w-full p-3 rounded-lg border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-4"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  placeholder="Enter new password"
  required
/>
          {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
          {message && <p className="text-green-600 text-sm mb-2">{message}</p>}
          <button
            type="submit"
            className="w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition duration-300"
          >
            Reset Password
          </button>
        </form>
        <p className="mt-4 text-center text-gray-600">
          <Link to="/login" className="text-emerald-600 hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;
