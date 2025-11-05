import React from "react";
import { motion } from "framer-motion";
import { Clock, Eye, Edit3, Trash2 } from "lucide-react";

const NoteCard = ({ note, onView, onEdit, onDelete }) => {
  return (
    <motion.div
      key={note._id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="p-5 rounded-2xl bg-white hover:bg-emerald-50 transition-all shadow-md hover:shadow-lg border border-gray-200 flex flex-col justify-between"
    >
      <div>
        <h2 data-testid="note-title" className="text-xl font-semibold text-emerald-700 mb-2">
          {note.title}
        </h2>
        <div
          className="text-gray-700 text-sm line-clamp-4 mb-3 prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: note.content }}
        />
      </div>

      <div className="flex justify-between items-center mt-3 text-gray-600 text-xs">
        <span className="flex items-center gap-1">
          <Clock size={14} className="text-emerald-600" />
          {new Date(note.updatedAt).toLocaleDateString()}
        </span>
        <div className="flex gap-3">
          <button
            onClick={onView}
            className="text-gray-600 hover:text-emerald-600 transition"
            title="View"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={onEdit}
            className="text-gray-600 hover:text-blue-600 transition"
            title="Edit"
          >
            <Edit3 size={16} />
          </button>
          <button
            onClick={() => onDelete(note._id)}
            className="text-gray-600 hover:text-red-600 transition"
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default NoteCard;
