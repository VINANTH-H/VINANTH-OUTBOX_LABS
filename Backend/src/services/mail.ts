import nodemailer from 'nodemailer';

/**
 * Sends an email using Ethereal (a fake SMTP service for developers).
 * We create a test account on the fly to avoid needing manual signups!
 */
export const sendFakeEmail = async (senderEmail: string, to: string, subject: string, text: string) => {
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
    const testAccount = await nodemailer.createTestAccount();
    smtpConfig.auth.user = testAccount.user;
    smtpConfig.auth.pass = testAccount.pass;
  }

  // 2. Create a transporter
  const transporter = nodemailer.createTransport(smtpConfig);

  // 3. Send the actual email
  const info = await transporter.sendMail({
    from: `"${senderEmail}" <${senderEmail}>`, // NOW SUPPORTS MULTIPLE SENDERS!
    to, // list of receivers
    subject, // Subject line
    text // plain text body
  });

  console.log(`✅ Email sent to ${to}!`);
  // Ethereal provides a special URL to "view" the fake email you just sent!
  console.log(`🔗 Preview URL: ${nodemailer.getTestMessageUrl(info)}`);

  return info;
};
