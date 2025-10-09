import express from "express";
import { protect } from "../middlewares/authMiddleware.js"
import { getNotes, createNote, updateNote, deleteNotes, getOneNote } from "../controllers/noteController.js";

const router=express.Router();

router.route("/").get(protect,getNotes).post(protect,createNote);

router.route("/:id").put(protect,updateNote).delete(protect,deleteNotes).get(protect, getOneNote);

export default router;