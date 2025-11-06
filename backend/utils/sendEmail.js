import nodemailer from "nodemailer";
import logger from "./logger.js";

const sendEmail = async (to, subject, html) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail", // you can also use SMTP config for production
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"Notes App" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    };

    await transporter.sendMail(mailOptions);
    logger.info({ to, subject }, "Reset password email sent successfully");
  } catch (error) {
    logger.error({ error: error.message }, "Error sending email");
    throw new Error("Email could not be sent");
  }
};

export default sendEmail;
