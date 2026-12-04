const nodemailer = require("nodemailer");

// Needs two environment variables on the server:
//   EMAIL_USER  = the Gmail address that sends the codes
//   EMAIL_PASS  = a Gmail App Password (16 characters, not the normal Gmail password)
let transporter = null;

const isConfigured = () => Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
  }
  return transporter;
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

  if (!isConfigured()) {
    // Local development without email set up: print the code in the terminal instead.
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email is not configured on the server");
    }
    console.log(`[DEV] Code for ${to} (${purpose}): ${otp}`);
    return;
  }

  await getTransporter().sendMail({
    from: `"SkillDNA" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
  });
  console.log(`Code email sent to ${to} (${purpose})`);
}

module.exports = { sendOtpEmail };
