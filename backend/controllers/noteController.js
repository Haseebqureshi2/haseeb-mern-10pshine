import Note from "../models/Note.js";


const getNotes = async (req, res) => {
    try {
        const notes = await Note.find({ user: req.user._id }).sort({ createdAt: -1 });
        if (!notes || notes.length === 0) {
            return res.status(200).json({ message: "No Notes Available" });
        }
        res.json(notes);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}
const getOneNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note)
            return res.status(404).json({ message: "Note not Available" });
        if (note.user.toString() !== req.user._id.toString())
            return res.status(403).json({ message: "Not authorized to view this note" });

        res.status(200).json(note);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const createNote = async (req, res) => {
    try {
        const { title, content } = req.body;
        if (!title || !content)
            return res.status(400).json({ message: "Title and Content are Required" });

        const note = await Note.create({
            user: req.user._id,
            title,
            content,
        })
        res.status(200).json(note);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

const updateNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note)
            return res.status(404).json({ message: "No Notes Found" });

        if (note.user.toString() !== req.user._id.toString())
            return res.status(403).json({ message: "Not Authorized" });

        const updatedNotes = await Note.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true },
        );
        res.status(200).json(updatedNotes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const deleteNotes = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note)
            return res.status(403).json({ message: "No notes found" });

        if (note.user.toString() !== req.user.id)
            return res.status(401).json({ message: "No authorized" });

        await note.deleteOne(
            res.status(200).json({ message: "Delete Successfully" })
        );
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

export { getNotes, createNote, updateNote, deleteNotes, getOneNote };