import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Trash2, Edit3 } from "lucide-react";
import api from "../utils/api";
import Navbar from "../components/Navbar";
import ConfirmModal from "../components/ConfirmModal";
const NoteView = () => {
    const { id } = useParams();
    const [note, setNote] = useState(null);
    const navigate = useNavigate();
    const [showConfirm, setShowConfirm] = useState(false);

    useEffect(() => {
        const fetchNote = async () => {
            try {
                const res = await api.get(`/notes/${id}`);
                setNote(res.data);
            } catch (error) {
                console.error("Error fetching note:", error);
            }
        };
        fetchNote();
    }, [id]);



    const handleDelete = async () => {
        try {
            await api.delete(`/notes/${id}`);
            navigate("/dashboard");
        } catch (error) {
            console.error("Error deleting note:", error);
        }
    };

    if (!note) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-indigo-100 via-white to-emerald-100 text-gray-600">
                Loading...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-emerald-100 text-gray-800">

            <Navbar />

            {/* Note Content */}
            <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur-sm p-8 mt-10 rounded-2xl shadow-lg border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-gray-600 hover:text-emerald-600 transition"
                    >
                        <ArrowLeft size={18} /> Back
                    </button>

                    <div className="flex gap-3">
                        <button
                            onClick={() => navigate(`/edit-note/${id}`)}
                            className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 px-3 py-1.5 rounded-lg text-white text-sm transition"
                        >
                            <Edit3 size={16} /> Edit
                        </button>
                        <button
                            title="Delete Note"
                            onClick={() => setShowConfirm(true)}
                            className="flex items-center gap-2 bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg text-white text-sm transition"
                        >
                            <Trash2 size={16} /> Delete
                        </button>

                    </div>
                </div>

                <h1 className="text-3xl font-bold text-emerald-700 mb-4">{note.title}</h1>
                <div
                    className="text-gray-700 whitespace-pre-line leading-relaxed prose max-w-none"
                    dangerouslySetInnerHTML={{ __html: note.content }}
                ></div>

            </div>
            <ConfirmModal
                isOpen={showConfirm}
                title="Delete Note"
                message="Are you sure you want to delete this note?"
                onConfirm={handleDelete}
                onCancel={() => setShowConfirm(false)}
            />
        </div>

    );
};

export default NoteView;
