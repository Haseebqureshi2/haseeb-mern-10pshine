// src/pages/NoteEditor.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../utils/api";

const NoteEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState({ title: "", content: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) {
      api.get(`/notes/${id}`).then((res) => setNote(res.data)).catch(console.error);
    }
  }, [id]);

  const handleChange = (e) => {
    setNote({ ...note, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (id) {
        await api.put(`/notes/${id}`, note);
      } else {
        await api.post("/notes", note);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save note");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-slate-900 to-emerald-800 text-gray-100">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-lg">
        <h2 className="text-2xl font-bold text-center text-emerald-600 mb-6">
          {id ? "Edit Note" : "Create Note"}
        </h2>
        <form onSubmit={handleSubmit}>
          <label className="block text-gray-700 font-medium mb-1">Title</label>
          <input
            type="text"
            name="title"
            value={note.title}
            onChange={handleChange}
            placeholder="Note title"
            className="w-full p-3 border border-gray-300 text-gray-900 rounded-lg mb-4 focus:ring-2 focus:ring-emerald-500"
            required
          />

          <label className="block text-gray-700 font-medium mb-1">Content</label>
          <textarea
            name="content"
            value={note.content}
            onChange={handleChange}
            placeholder="Write your note..."
            className="w-full h-40 p-3 border border-gray-300 text-gray-900 rounded-lg mb-4 focus:ring-2 focus:ring-emerald-500"
          />

          {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
          <button
            type="submit"
            className="w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition duration-300"
          >
            {id ? "Update Note" : "Save Note"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default NoteEditor;
