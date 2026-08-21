import nodemailer from 'nodemailer';

/**
 * Sends an email using Ethereal (a fake SMTP service for developers).
 * We create a test account on the fly to avoid needing manual signups!
 */
export const sendFakeEmail = async (senderEmail: string, to: string, subject: string, text: string) => {
  // 1. Generate a test account automatically
  const testAccount = await nodemailer.createTestAccount();

  // 2. Create a transporter using Ethereal's SMTP details
  const transporter = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: testAccount.user, // generated ethereal user
      pass: testAccount.pass, // generated ethereal password
    },
  });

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
