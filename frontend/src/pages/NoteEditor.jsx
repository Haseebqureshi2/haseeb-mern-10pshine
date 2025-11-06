// src/pages/NoteEditor.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../utils/api";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";


import { ArrowLeft, Save } from "lucide-react";

const NoteEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [note, setNote] = useState({ title: "", content: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch existing note if editing
  useEffect(() => {
    if (id) {
      (async () => {
        try {
          const res = await api.get(`/notes/${id}`);
          setNote(res.data);
        } catch (err) {
          console.error("Error fetching note:", err);
        }
      })();
    }
  }, [id]);

  const handleChange = (field, value) => {
    setNote((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!note.title.trim()) {
    setError("Title cannot be empty");
    return;
  }
  if (!note.content.trim()) {
    setError("Content cannot be empty");
    return;
  }
    setLoading(true);
    try {
      if (id) {
        await api.put(`/notes/${id}`, note);
      } else {
        await api.post("/notes", note);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save note");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 flex justify-center items-center p-6">
      <div className="bg-white shadow-2xl rounded-2xl w-full max-w-3xl p-8 border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center text-gray-600 hover:text-emerald-600 transition"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back
          </button>
          <h2 className="text-2xl font-bold text-emerald-700">
            {id ? "Edit Note" : "Create Note"}
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Title Input */}
          <input
            type="text"
            name="title"
            value={note.title}
            onChange={(e) => handleChange("title", e.target.value)}
            placeholder="Enter note title..."
            className="w-full p-3 border border-gray-300 rounded-lg mb-4 text-gray-800 focus:ring-2 focus:ring-emerald-400"
            required
          />

          {/* Rich Text Editor */}
        <ReactQuill
  theme="snow"
  value={note.content}
  onChange={(value) => handleChange("content", value)}
  placeholder="Start writing your note..."
  className="bg-white rounded-lg mb-6 quill-editor"
/>

          {error && (
            <p className="text-red-500 text-sm mb-4">{error}</p>
          )}

          {/* Buttons */}
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="px-5 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition disabled:opacity-60"
            >
              <Save size={18} />
              {loading ? "Saving..." : id ? "Update Note" : "Save Note"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NoteEditor;
