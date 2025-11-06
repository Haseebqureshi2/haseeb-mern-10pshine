import user from "../models/user.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import logger from "../utils/logger.js";
import sendEmail from "../utils/sendEmail.js";

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const userExist = await user.findOne({ email });

        if (userExist) {
            logger.warn({ email }, "User registration attempt with existing email");
            return res.status(400).json({ message: "User Already Exist" });
        }
        const hashPassword = await bcrypt.hash(password, 10);
        const newUser = await user.create({ name, email, password: hashPassword });
        const token = generateToken(newUser._id)

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 24 * 60 * 60 * 1000,
        });
        logger.info({ userId: newUser._id, email }, "User registered successfully");
        res.status(201).json({
            _id: newUser._id,
            name: newUser.name,
            email: newUser.email,


        });
    } catch (error) {
        logger.error({ error: error.message }, "Error during user registration");
        res.status(500).json({ message: error.message });

    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const existUser = await user.findOne({ email });

        if (!existUser) {
            logger.warn({ email }, "Login attempt for non-existing user");
            return res.status(400).json({ message: "User not exist" });
        }
        const isMatch = await bcrypt.compare(password, existUser.password);

        if (!isMatch) {
            logger.warn({ email }, "Invalid credentials during login");
            return res.status(400).json({ message: "invalid Credentails" });
        }
        const token = generateToken(existUser._id)

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 24 * 60 * 60 * 1000,
        });
        logger.info({ userId: existUser._id, email }, "User logged in successfully");
        res.status(200).json({
            _id: existUser._id,
            name: existUser.name,
            emaii: existUser.email,

        });
    } catch (error) {
        logger.info({ userId: existUser._id, email }, "User logged in successfully");
        res.status(500).json({ message: error.message });
    }
};

const logoutUser = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
        });
        logger.info({ userId: req.user?._id }, "User logged out successfully");
        res.status(200).json({
            message: "Logout Sucessfully"
        });
    } catch (error) {
        logger.error({ error: error.message }, "Error during logout");
        res.status(500).json({ message: error.message });
    }
};


const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });
};


const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const existingUser = await user.findOne({ email });

        if (!existingUser) {
            logger.warn({ email }, "Forgot password request for non-existing user");
            return res.status(404).json({ message: "User not found" });
        }

        const resetToken = existingUser.generatePasswordResetToken();
        await existingUser.save({ validateBeforeSave: false });

        const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
        const message = `
      <h2>Reset Your Password</h2>
      <p>You requested to reset your password.</p>
      <p>Click the link below (valid for 15 minutes):</p>
      <a href="${resetUrl}" target="_blank"
         style="color:white; background-color:#10b981; padding:10px 15px;
         border-radius:5px; text-decoration:none;">Reset Password</a>
    `;

        await sendEmail(existingUser.email, "Password Reset", message);
        res.status(200).json({ message: "Password reset email sent successfully" });
    } catch (error) {
        logger.error({ error: error.message }, "Error in forgotPassword");
        res.status(500).json({ message: error.message });
    }
};


const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        const resetPasswordToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const foundUser = await user.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() },
        });


        if (!foundUser) {
            return res.status(400).json({ message: "Invalid or expired token" });
        }

        const hashed = await bcrypt.hash(password, 10);
        foundUser.password = hashed;
        foundUser.resetPasswordToken = undefined;
        foundUser.resetPasswordExpire = undefined;

        await foundUser.save();
        logger.info({ userId: foundUser._id }, "Password reset successful");
        res.status(200).json({ message: "Password reset successful" });
    } catch (error) {
        logger.error({ error: error.message }, "Error in resetPassword");
        res.status(500).json({ message: error.message });
    }
};

export { registerUser, loginUser, logoutUser, forgotPassword, resetPassword };

