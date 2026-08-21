"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailsRouter = void 0;
const express_1 = require("express");
const db_1 = require("../db");
exports.emailsRouter = (0, express_1.Router)();
// GET /api/emails/scheduled
exports.emailsRouter.get('/scheduled', async (req, res) => {
    try {
        const scheduledEmails = await db_1.prisma.emailJob.findMany({
            where: {
                status: 'PENDING'
            },
            include: {
                campaign: true // Includes the subject and body from the Campaign table
            },
            orderBy: {
                scheduledFor: 'asc'
            }
        });
        res.json(scheduledEmails);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch scheduled emails" });
    }
});
// GET /api/emails/sent
exports.emailsRouter.get('/sent', async (req, res) => {
    try {
        const sentEmails = await db_1.prisma.emailJob.findMany({
            where: {
                status: 'SENT'
            },
            include: {
                campaign: true
            },
            orderBy: {
                sentAt: 'desc'
            }
        });
        res.json(sentEmails);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch sent emails" });
    }
});
//# sourceMappingURL=emails.js.map