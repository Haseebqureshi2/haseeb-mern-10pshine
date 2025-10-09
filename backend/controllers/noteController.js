import Note from "../models/Note.js";
import logger from "../utils/logger.js";

const getNotes = async (req, res) => {
    try {
        const notes = await Note.find({ user: req.user._id }).sort({ createdAt: -1 });
        if (!notes || notes.length === 0) {
            logger.info({ userId: req.user._id }, "No notes available for user");
            return res.status(200).json({ message: "No Notes Available" });
        }
        logger.info({ userId: req.user._id, count: notes.length }, "Fetched all notes");
        res.json(notes);

    } catch (error) {
        logger.error({ error: error.message, userId: req.user._id }, "Error fetching notes");
        res.status(500).json({ message: error.message });
    }
}
const getOneNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note) {
            logger.warn({ noteId: req.params.id }, 'No Notes Found');
            return res.status(404).json({ message: "Note not Available" });
        }
        if (note.user.toString() !== req.user._id.toString()) {
            logger.warn({ noteId: req.params.id, userId: req.user._id }, "Unauthorized note access attempt");
            return res.status(403).json({ message: "Not authorized to view this note" });
        }
        logger.info({ noteId: req.params.id, userId: req.user._id }, 'Fetched note successfully');
        res.status(200).json(note);
    } catch (error) {
        logger.error({ error: error.message, noteId: req.params.id }, "Error fetching note");
        res.status(500).json({ message: error.message });
    }
}

const createNote = async (req, res) => {
    try {
        const { title, content } = req.body;
        if (!title || !content) {
            logger.warn({ userId: req.user._id }, "Title or content missing in create note");
            return res.status(400).json({ message: "Title and Content are Required" });
        }
        const note = await Note.create({
            user: req.user._id,
            title,
            content,
        })
        logger.info({ userId: req.user._id, noteId: note._id }, "Note created successfully");
        res.status(200).json(note);
    } catch (error) {
        logger.error({ error: error.message, userId: req.user._id }, "Error creating note");
        return res.status(500).json({ message: error.message });
    }
}

const updateNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note) {
            logger.warn({ noteId: req.params.id }, "Note not found during update");
            return res.status(404).json({ message: "No Notes Found" });
        }
        if (note.user.toString() !== req.user._id.toString()) {
            logger.warn({ noteId: req.params.id, userId: req.user._id }, "Unauthorized note update attempt");
            return res.status(403).json({ message: "Not Authorized" });
        }
        const updatedNotes = await Note.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true },
        );
        logger.info({ noteId: req.params.id, userId: req.user._id }, "Note updated successfully");
        res.status(200).json(updatedNotes);
    } catch (error) {
        logger.error({ error: error.message, noteId: req.params.id }, "Error updating note");
        res.status(500).json({ message: error.message });
    }
}

const deleteNotes = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note) {
            logger.warn({ noteId: req.params.id }, "Attempt to delete non-existing note");
            return res.status(403).json({ message: "No notes found" });
        }
        if (note.user.toString() !== req.user.id) {
            logger.warn({ noteId: req.params.id, userId: req.user.id }, "Unauthorized delete attempt");
            return res.status(401).json({ message: "No authorized" });
        }
        await note.deleteOne(
            res.status(200).json({ message: "Delete Successfully" })
        );
        logger.info({ noteId: req.params.id, userId: req.user.id }, "Note deleted successfully");
    } catch (error) {
        logger.error({ error: error.message, noteId: req.params.id }, "Error deleting note");
        res.status(500).json({ message: error.message });
    }
}

export { getNotes, createNote, updateNote, deleteNotes, getOneNote };