const nodemailer = require("nodemailer");

// Email sending. Resend is used first, because it works over HTTPS and is not blocked on Render.
// Environment variables:
//   RESEND_API_KEY = API key from resend.com
//   EMAIL_FROM     = sender address, for example onboarding@resend.dev (testing)
// Fallback: if RESEND_API_KEY is not set, Gmail is used (EMAIL_USER and EMAIL_PASS).
let transporter = null;

const hasResend = () => Boolean(process.env.RESEND_API_KEY);
const hasGmail = () => Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
  }
  return transporter;
}

async function sendWithResend({ to, subject, text }) {
  const from = process.env.EMAIL_FROM || "onboarding@resend.dev";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: `SkillDNA <${from}>`, to: [to], subject, text }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Resend ${response.status}: ${detail}`);
  }
}

async function sendWithGmail({ to, subject, text }) {
  await getTransporter().sendMail({
    from: `"SkillDNA" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
  });
}

async function deliver({ to, subject, text, purpose }) {
  if (hasResend()) {
    await sendWithResend({ to, subject, text });
  } else if (hasGmail()) {
    await sendWithGmail({ to, subject, text });
  } else {
    // Local development without email set up: print the email in the terminal instead.
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email is not configured on the server");
    }
    console.log(`[DEV] Email to ${to} (${purpose}): ${subject}\n${text}`);
    return;
  }
  console.log(`Email sent to ${to} (${purpose})`);
}

async function sendOtpEmail({ to, name, otp, purpose }) {
  const isReset = purpose === "reset";
  const subject = isReset ? "Your SkillDNA password reset code" : "Your SkillDNA verification code";
  const action = isReset ? "reset your password" : "verify your email";
  const text =
    `Hi ${name},\n\n` +
    `Use this code to ${action}: ${otp}\n\n` +
    "The code expires in 10 minutes. If you did not ask for it, you can ignore this email.\n\n" +
    "SkillDNA";
  await deliver({ to, subject, text, purpose });
}

// Sent when someone tries to sign up with an email that already has a verified account.
async function sendNoticeEmail({ to, name }) {
  const text =
    `Hi ${name},\n\n` +
    "Someone tried to create a SkillDNA account with this email address.\n\n" +
    "If that was you, log in with your password. If you forgot it, use Forgot password on the login page.\n\n" +
    "If it was not you, you can ignore this email. Nothing has changed on your account.\n\n" +
    "SkillDNA";
  await deliver({ to, subject: "SkillDNA: sign-up attempt with your email", text, purpose: "notice" });
}

module.exports = { sendOtpEmail, sendNoticeEmail };
