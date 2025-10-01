import jwt from "jsonwebtoken";
import user from "../models/user";
export const protect= async (req,res,next) => {
    try {
       const token=req.cookies.token;
       if (!token)
        return res.status(401).json({message:"Not authorized, no token"});
    const decode= jwt.verify(token, process.env.JWT_SECRET);
    req.user= await user.findById(decode.id).select("-password");
    next();

    } catch (error) {
       res.status(401).json({message:error.message}); 
    }
}