import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  SortDesc,
  SortAsc,
} from "lucide-react";
import api from "../utils/api";
import NoteCard from "../components/NoteCard";
import Navbar from "../components/Navbar";
import ConfirmModal from "../components/ConfirmModal";

const Dashboard = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const res = await api.get("/notes");
        setNotes(Array.isArray(res.data) ? res.data : res.data.notes || []);
      } catch (error) {
        console.error("Error fetching notes:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchNotes();
  }, []);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/notes/${deleteTarget}`);
      setNotes((prev) => prev.filter((note) => note._id !== deleteTarget));
      setDeleteTarget(null);
    } catch (error) {
      console.error("Error deleting note:", error);
    }
  };

  const filteredNotes = useMemo(() => {
    let filtered = notes.filter((note) =>
      `${note.title} ${note.content}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );

    if (sortOrder === "newest") {
      filtered = filtered.sort(
        (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
      );
    } else {
      filtered = filtered.sort(
        (a, b) => new Date(a.updatedAt) - new Date(b.updatedAt)
      );
    }

    return filtered;
  }, [notes, searchTerm, sortOrder]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-slate-900 to-emerald-800">
        {/* <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-emerald-400"></div> */}
        <div
          role="status"
          className="animate-spin rounded-full h-12 w-12 border-t-4 border-emerald-400"
        />

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 text-gray-800">
      <Navbar />

      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
          <h1 className="text-3xl font-bold text-emerald-700">Dashboard</h1>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="search notes"
                className="pl-10 pr-4 py-2 rounded-lg bg-white text-gray-800 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

            </div>

            {/* Sort */}
            <button
              onClick={() =>
                setSortOrder(sortOrder === "newest" ? "oldest" : "newest")
              }
              className="p-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-100 transition"
              title={`Sort by ${sortOrder === "newest" ? "Oldest" : "Newest"}`}
            >
              {sortOrder === "newest" ? <SortDesc size={20} /> : <SortAsc size={20} />}
            </button>


            {/* Create Note */}
            <button
             data-testid="new-note-btn"
              onClick={() => navigate("/create-note")}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 px-4 py-2 rounded-lg font-medium text-white transition shadow-md"
            >
              <Plus size={18} /> New Note
            </button>
          </div>
        </div>

        {/* Notes List */}
        {filteredNotes.length === 0 ? (
          <div className="text-center text-gray-500 mt-20">
            <p className="text-lg">No notes found</p>
            <p className="text-sm opacity-75">
              Try creating a new one or changing your search.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredNotes.map((note) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  onView={() => navigate(`/note/${note._id}`)}
                  onEdit={() => navigate(`/edit-note/${note._id}`)}
                  onDelete={() => setDeleteTarget(note._id)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}

      </div>
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Note"
        message="Are you sure you want to delete this note?"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
export default Dashboard;
