const crypto = require("crypto");

const OTP_TTL_MS = 10 * 60 * 1000; // a code is valid for 10 minutes
const MAX_ATTEMPTS = 5; // wrong guesses allowed before the code is thrown away
const RESEND_COOLDOWN_MS = 60 * 1000; // wait between two codes for the same account

const pepper = () => process.env.JWT_SECRET || "skilldna-dev-secret";

function generateOtp() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, "0");
}

// The purpose and email are part of the hash, so a "verify" code cannot be used as a "reset" code.
function hashOtp(otp, email, purpose) {
  return crypto.createHmac("sha256", pepper()).update(`${purpose}:${email}:${otp}`).digest("hex");
}

function otpMatches(otp, user, purpose) {
  if (!user.otpHash) return false;
  const expected = Buffer.from(hashOtp(otp, user.email, purpose));
  const stored = Buffer.from(user.otpHash);
  return expected.length === stored.length && crypto.timingSafeEqual(expected, stored);
}

module.exports = { generateOtp, hashOtp, otpMatches, OTP_TTL_MS, MAX_ATTEMPTS, RESEND_COOLDOWN_MS };
