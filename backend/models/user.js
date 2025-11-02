import mongoose from "mongoose";
import crypto from "crypto";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    resetPasswordToken: { type: String, default: null },
    resetPasswordExpire: { type: Date, default: null },
  },
  { timestamps: true }
);

// ✅ Generate and hash reset token method
userSchema.methods.generatePasswordResetToken = function () {
  // 1️⃣ Create raw reset token
  const resetToken = crypto.randomBytes(32).toString("hex");

  // 2️⃣ Hash and set it on the user document
  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  // 3️⃣ Set expiry (15 minutes)
  this.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

  // 4️⃣ Return plain token (for email link)
  return resetToken;
};

const user = mongoose.model("user", userSchema);
export default user;
