/**
 * Sends an email using Ethereal (a fake SMTP service for developers).
 * We create a test account on the fly to avoid needing manual signups!
 */
export declare const sendFakeEmail: (senderEmail: string, to: string, subject: string, text: string) => Promise<import("nodemailer/lib/smtp-transport").SentMessageInfo>;
//# sourceMappingURL=mail.d.ts.map