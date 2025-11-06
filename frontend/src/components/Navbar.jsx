import React from "react";
import { LogOut, NotebookPen, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify"; // ✅ import toast
import api from "../utils/api";

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // ✅ Call backend logout API
      await api.post("/auth/logout");

      // ✅ Clear any local tokens (just in case)
      localStorage.removeItem("token");

      // ✅ Show success toast
      toast.success("Logged out successfully!", {
        position: "top-right",
        autoClose: 2000,
        hideProgressBar: false,
        pauseOnHover: true,
        draggable: true,
        theme: "light",
      });

      // ✅ Redirect to login page after short delay
      setTimeout(() => navigate("/"), 1500);
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Logout failed. Please try again.");
    }
  };

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
        {/* Left: Brand */}
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => navigate("/dashboard")}
        >
          <NotebookPen size={22} className="text-emerald-600" />
          <h1 className="text-xl font-semibold text-gray-800">
            NoteSphere
          </h1>
        </div>

        {/* Right: Icons */}
        <div className="flex items-center gap-5">
          <button
            onClick={() => navigate("/profile")}
            className="text-gray-600 hover:text-emerald-600 transition"
            title="Profile"
          >
            <User size={20} />
          </button>

          <button
            onClick={handleLogout}
            className="text-gray-600 hover:text-red-500 transition"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
