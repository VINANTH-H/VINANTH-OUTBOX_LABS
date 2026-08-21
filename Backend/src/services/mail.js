"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendFakeEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
/**
 * Sends an email using Ethereal (a fake SMTP service for developers).
 * We create a test account on the fly to avoid needing manual signups!
 */
const sendFakeEmail = async (senderEmail, to, subject, text) => {
    let smtpConfig = {
        host: process.env.SMTP_HOST || "smtp.ethereal.email",
        port: parseInt(process.env.SMTP_PORT || "587"),
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        }
    };
    // If credentials are not provided in environment variables, generate a test account on the fly
    if (!smtpConfig.auth.user || !smtpConfig.auth.pass) {
        console.log("ℹ️ No SMTP credentials in environment variables, generating on the fly...");
        const testAccount = await nodemailer_1.default.createTestAccount();
        smtpConfig.auth.user = testAccount.user;
        smtpConfig.auth.pass = testAccount.pass;
    }
    // 2. Create a transporter
    const transporter = nodemailer_1.default.createTransport(smtpConfig);
    // 3. Send the actual email
    const info = await transporter.sendMail({
        from: `"${senderEmail}" <${senderEmail}>`, // NOW SUPPORTS MULTIPLE SENDERS!
        to, // list of receivers
        subject, // Subject line
        text // plain text body
    });
    console.log(`✅ Email sent to ${to}!`);
    // Ethereal provides a special URL to "view" the fake email you just sent!
    console.log(`🔗 Preview URL: ${nodemailer_1.default.getTestMessageUrl(info)}`);
    return info;
};
exports.sendFakeEmail = sendFakeEmail;
//# sourceMappingURL=mail.js.map