const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",

  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function verifyEmailConnection() {
  await transporter.verify();

  console.log(
    "Email server connection verified"
  );
}

async function sendEmail({
  to,
  subject,
  html,
}) {
  return transporter.sendMail({
    from:
      process.env.EMAIL_FROM ||
      process.env.SMTP_USER,

    to,
    subject,
    html,
  });
}

module.exports = {
  transporter,
  verifyEmailConnection,
  sendEmail,
};