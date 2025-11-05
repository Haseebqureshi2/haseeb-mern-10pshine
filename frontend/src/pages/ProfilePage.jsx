import React, { useEffect, useState } from "react";
import api from "../utils/api";
import { motion } from "framer-motion";
import { LogOut, Edit3, Save, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ProfilePage = () => {
  const [user, setUser] = useState({ name: "", email: "" });
  const [editMode, setEditMode] = useState(false);
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/users/profile");
        setUser(res.data);
      } catch (err) {
        console.error("Error fetching profile:", err);
      }
    })();
  }, []);

 const handleUpdate = async () => {
  setMessage(""); // clear any old messages

  // Trim and validate inputs
  if (!user.name.trim() || !user.email.trim()) {
    setMessage("Name and Email cannot be empty!");
    return;
  }

  try {
    setLoading(true);
    const res = await api.put("/users/profile", user);
    setUser(res.data);
    setEditMode(false);
    setMessage("Profile updated successfully!");
  } catch (err) {
    console.error("Update failed:", err);
    setMessage("Failed to update profile.");
  } finally {
    setLoading(false);
    // Auto-hide message after a few seconds
    setTimeout(() => setMessage(""), 3000);
  }
};

  const handleChangePassword = async () => {
  setMessage(""); // clear any previous message

  // simple validation
  if (!passwords.currentPassword.trim() || !passwords.newPassword.trim()) {
    setMessage("Please fill in both fields!");
    return;
  }

  try {
    setLoading(true);
    await api.put("/users/change-password", passwords);
    setPasswords({ currentPassword: "", newPassword: "" });
    setMessage("Password changed successfully!");
  } catch (err) {
    console.error("Password change failed:", err);
    // show server message if available
    const errorMsg =
      err.response?.data?.message ||
      err.response?.data?.error ||
      "Failed to change password. Please try again.";
    setMessage(errorMsg);
  } finally {
    setLoading(false);
    setTimeout(() => setMessage(""), 4000);
  }
};


  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 flex justify-center items-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-lg border border-gray-200"
      >
        <h2 data-testid="profile-heading" className="text-2xl font-bold text-emerald-700 mb-6 text-center">
  User Profile
</h2>

{message && (
  <div
    className={`text-center mb-4 font-medium ${
      message.toLowerCase().includes("failed") ||
      message.toLowerCase().includes("incorrect") ||
      message.toLowerCase().includes("empty")
        ? "text-red-600"
        : "text-green-600"
    }`}
  >
    {message}
  </div>
)}


        {/* User Details */}
        <div className="space-y-4">
          {/* Name Field */}
          <div>
            <label className="text-gray-600 text-sm">Name</label>
            <input
              type="text"
              value={user.name}
              disabled={!editMode}
              onChange={(e) => setUser({ ...user, name: e.target.value })}
              className={`w-full p-3 border rounded-lg text-gray-900 placeholder-gray-400
      ${editMode ? "border-emerald-400 bg-white" : "border-gray-300 bg-gray-100 cursor-not-allowed"}
    `}
            />
          </div>

          {/* Email Field */}
          <div>
            <label className="text-gray-600 text-sm">Email</label>
            <input
              type="email"
              value={user.email}
              disabled={!editMode}
              onChange={(e) => setUser({ ...user, email: e.target.value })}
              className={`w-full p-3 border rounded-lg text-gray-900 placeholder-gray-400
      ${editMode ? "border-emerald-400 bg-white" : "border-gray-300 bg-gray-100 cursor-not-allowed"}
    `}
            />
          </div>


         <div className="flex justify-between mt-4">
  {editMode ? (
    <button
      onClick={handleUpdate}
      className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-lg hover:bg-emerald-700 transition font-medium shadow-sm"
    >
      <Save size={18} />
      Save
    </button>
  ) : (
    <button
      onClick={() => setEditMode(true)}
      className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-emerald-500 text-emerald-600 hover:bg-emerald-50 transition font-medium shadow-sm"
    >
      <Edit3 size={18} />
      Edit Profile
    </button>
  )}

  <button
    onClick={handleLogout}
    className="flex items-center gap-2 px-5 py-2.5 text-red-600 border border-red-400 hover:bg-red-50 rounded-lg transition font-medium shadow-sm"
  >
    <LogOut size={18} />
    Logout
  </button>
</div>

        </div>

       {/* Change Password */}
<div className="mt-8 border-t pt-6">
  <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
    <Lock size={18} /> Change Password
  </h3>

  {/* Current Password */}
  <div className="relative mb-3">
    <input
      type={passwords.showCurrent ? "text" : "password"}
      placeholder="Current password"
      value={passwords.currentPassword}
      onChange={(e) =>
        setPasswords({ ...passwords, currentPassword: e.target.value })
      }
      className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 pr-10"
    />
    {passwords.currentPassword && (
      <button
        type="button"
        onClick={() =>
          setPasswords({ ...passwords, showCurrent: !passwords.showCurrent })
        }
        className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-emerald-600"
      >
        {passwords.showCurrent ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13.875 18.825A10.05 10.05 0 0112 19c-5.25 0-9.75-3.75-11-8.25C2.25 6.75 6.75 3 12 3c2.325 0 4.425.75 6.075 2.025M19.5 12a7.5 7.5 0 00-7.5-7.5M3 3l18 18"
            />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    )}
  </div>

  {/* New Password */}
  <div className="relative mb-4">
    <input
      type={passwords.showNew ? "text" : "password"}
      placeholder="New password"
      value={passwords.newPassword}
      onChange={(e) =>
        setPasswords({ ...passwords, newPassword: e.target.value })
      }
      className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 pr-10"
    />
    {passwords.newPassword && (
      <button
        type="button"
        onClick={() =>
          setPasswords({ ...passwords, showNew: !passwords.showNew })
        }
        className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-emerald-600"
      >
        {passwords.showNew ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13.875 18.825A10.05 10.05 0 0112 19c-5.25 0-9.75-3.75-11-8.25C2.25 6.75 6.75 3 12 3c2.325 0 4.425.75 6.075 2.025M19.5 12a7.5 7.5 0 00-7.5-7.5M3 3l18 18"
            />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    )}
  </div>

  <button
    onClick={handleChangePassword}
    className="w-full bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 transition"
  >
    Update Password
  </button>
</div>
      </motion.div>
    </div>
  );
};

export default ProfilePage;
