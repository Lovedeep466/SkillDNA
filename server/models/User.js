const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },

    // false for new sign-ups until they confirm the email code.
    // Accounts created before this change have no value and keep working.
    emailVerified: { type: Boolean },

    // One code at a time. Only a hash is stored, never the code itself.
    otpHash: String,
    otpPurpose: String, // "verify" or "reset"
    otpExpiresAt: Date,
    otpAttempts: { type: Number, default: 0 },
    otpSentAt: Date,

    targetRole: { type: String, default: "" },
    experienceLevel: { type: String, default: "" },
    education: { type: String, default: "" },
    githubUsername: { type: String, default: "" },
    leetcodeUsername: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
