import jwt from "jsonwebtoken";
import user from "../models/user.js";

export const protect = async (req, res, next) => {
  try {
    let token;

    // Check cookies first (for frontend)
    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }
    // Or check Authorization header (for Postman)
    else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // If token not found
    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user and attach to request
    const foundUser = await user.findById(decoded.id).select("-password");

    if (!foundUser) {
      return res.status(401).json({ message: "User not found, invalid token" });
    }

    req.user = foundUser;
    next();
  } catch (error) {
    console.error("Token verification failed:", error.message);
    res.status(401).json({ message: "Not authorized, token invalid" });
  }
};
