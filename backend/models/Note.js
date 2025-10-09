import mongoose from "mongoose";


const noteSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
        title: {
            type: String,
            required: [true, "Please add title"],
        },
        content: {
            type: String,
            required: [true, "Please add content"],
        },

    },
    { timestamps: true }
);

const Note = mongoose.model("Note", noteSchema);

export default Note;