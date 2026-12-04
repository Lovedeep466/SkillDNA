const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { getPasswordProblems, joinList } = require("../utils/passwordPolicy");
const { generateOtp, hashOtp, otpMatches, OTP_TTL_MS, MAX_ATTEMPTS, RESEND_COOLDOWN_MS } = require("../utils/otp");
const { sendOtpEmail } = require("../utils/mailer");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Same answer whether or not the email exists, so people cannot discover which emails have accounts.
const GENERIC_SENT = "If that email is registered, a code has been sent to it.";

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
const normalizeEmail = (value) => (typeof value === "string" ? value.trim().toLowerCase() : "");
const loginReply = (user) => ({ _id: user._id, name: user.name, email: user.email, token: signToken(user._id) });

function issueOtp(user, purpose) {
  const code = generateOtp();
  user.otpHash = hashOtp(code, user.email, purpose);
  user.otpPurpose = purpose;
  user.otpExpiresAt = new Date(Date.now() + OTP_TTL_MS);
  user.otpAttempts = 0;
  user.otpSentAt = new Date();
  return code;
}

function clearOtp(user) {
  user.otpHash = undefined;
  user.otpPurpose = undefined;
  user.otpExpiresAt = undefined;
  user.otpAttempts = 0;
}

async function sendCode(user, purpose) {
  const code = issueOtp(user, purpose);
  await user.save();
  await sendOtpEmail({ to: user.email, name: user.name, otp: code, purpose });
}

function cooldownLeft(user) {
  if (!user.otpSentAt) return 0;
  const elapsed = Date.now() - new Date(user.otpSentAt).getTime();
  return Math.max(0, Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000));
}

// Returns a message if the code is wrong, expired or used up. Returns null if it is correct.
async function checkOtp(user, otp, purpose) {
  if (!user || !user.otpHash || user.otpPurpose !== purpose) {
    return "That code is invalid or has expired. Request a new one.";
  }
  if (!user.otpExpiresAt || new Date(user.otpExpiresAt) < new Date()) {
    clearOtp(user);
    await user.save();
    return "That code has expired. Request a new one.";
  }
  if (user.otpAttempts >= MAX_ATTEMPTS) {
    return "Too many wrong attempts. Request a new code.";
  }
  if (!otpMatches(String(otp || "").trim(), user, purpose)) {
    user.otpAttempts += 1;
    if (user.otpAttempts >= MAX_ATTEMPTS) {
      clearOtp(user);
      await user.save();
      return "Too many wrong attempts. Request a new code.";
    }
    await user.save();
    return "Wrong code. Check your email and try again.";
  }
  return null;
}

// REGISTER: no email code. The account is active straight away, and the user gets a token.
const registerUser = async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email = normalizeEmail(req.body.email);
    const password = req.body.password;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill all fields" });
    }
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }
    const problems = getPasswordProblems(password);
    if (problems.length > 0) {
      return res.status(400).json({ message: `Password must ${joinList(problems)}.` });
    }

    if (await User.findOne({ email })) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = await User.create({ name, email, password: hashedPassword });

    res.status(201).json(loginReply(user));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// LOGIN: email and password only. No email code here.
const loginUser = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = req.body.password;

    if (!email || typeof password !== "string" || !password) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    res.status(200).json(loginReply(user));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// FORGOT PASSWORD: emails a 6-digit code to a registered address.
const forgotPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const user = email ? await User.findOne({ email }) : null;

    if (!user) {
      return res.status(200).json({ message: GENERIC_SENT });
    }

    const wait = cooldownLeft(user);
    if (wait > 0) {
      return res.status(429).json({ message: `Please wait ${wait} seconds before requesting another code.` });
    }

    try {
      await sendCode(user, "reset");
    } catch (mailError) {
      console.error("Reset code email failed:", mailError.message);
      return res.status(500).json({ message: "We couldn't send the email right now. Try again in a minute." });
    }

    res.status(200).json({ message: GENERIC_SENT });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// RESET PASSWORD: the code must be right first, then the new password must pass the rules.
// A weak password does not use up the code, so the person can simply try again.
const resetPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = req.body.password;
    if (!email || !req.body.otp || !password) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    const user = await User.findOne({ email });
    const problem = await checkOtp(user, req.body.otp, "reset");
    if (problem) return res.status(400).json({ message: problem });

    const problems = getPasswordProblems(password);
    if (problems.length > 0) {
      return res.status(400).json({ message: `Password must ${joinList(problems)}.` });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    clearOtp(user);
    await user.save();

    res.status(200).json({ message: "Your password has been reset. You can log in now." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET PROFILE (Protected)
const getProfile = async (req, res) => {
  res.status(200).json(req.user);
};

// UPDATE PROFILE (Protected)
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.targetRole = req.body.targetRole ?? user.targetRole;
    user.experienceLevel = req.body.experienceLevel ?? user.experienceLevel;
    user.education = req.body.education ?? user.education;
    user.githubUsername = req.body.githubUsername ?? user.githubUsername;
    user.leetcodeUsername = req.body.leetcodeUsername ?? user.leetcodeUsername;

    const updatedUser = await user.save();

    res.status(200).json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      targetRole: updatedUser.targetRole,
      experienceLevel: updatedUser.experienceLevel,
      education: updatedUser.education,
      githubUsername: updatedUser.githubUsername,
      leetcodeUsername: updatedUser.leetcodeUsername,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { registerUser, loginUser, forgotPassword, resetPassword, getProfile, updateProfile };
