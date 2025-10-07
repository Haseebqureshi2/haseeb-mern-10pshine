import express from "express";
import  dotenv  from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";
const app=express();
app.use(express.json());
dotenv.config();
connectDB();

app.use("/api/auth", authRoutes);
app.use("/api/notes",noteRoutes);
const PORT=process.env.PORT || 5000;
app.listen(PORT, ()=>{
    console.log(`Server is running at PORT: ${PORT}`);
});