"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scheduleRouter = void 0;
const express_1 = require("express");
const db_1 = require("../db");
const emailQueue_1 = require("../queues/emailQueue");
exports.scheduleRouter = (0, express_1.Router)();
exports.scheduleRouter.post('/', async (req, res) => {
    const { senderEmail, subject, body, attachments, recipients, delayBetweenSeconds, hourlyLimit } = req.body;
    try {
        // 1. Save the overarching "Campaign" to the Database
        const campaign = await db_1.prisma.campaign.create({
            data: {
                senderEmail,
                subject,
                body,
                attachments,
                delayBetweenSeconds,
                hourlyLimit
            }
        });
        // 2. Database-Backed Rate Limiting (Redis Counter)
        const currentHourWindow = Math.floor(Date.now() / (60 * 60 * 1000));
        // We create a unique Redis key for this sender for this specific hour
        const redisKey = `rate_limit:${senderEmail}:${currentHourWindow}`;
        // Check how many emails this sender has ALREADY scheduled for this hour
        const alreadyScheduledStr = await emailQueue_1.redisConnection.get(redisKey);
        let alreadyScheduled = alreadyScheduledStr ? parseInt(alreadyScheduledStr) : 0;
        let totalEmailsScheduled = 0;
        for (let i = 0; i < recipients.length; i++) {
            const recipient = recipients[i];
            // We add the 'alreadyScheduled' count to 'i' to find this email's true position
            const absolutePosition = alreadyScheduled + i;
            // Calculate how many extra hours into the future this email belongs
            const extraHourWindows = Math.floor(absolutePosition / hourlyLimit);
            // Calculate the specific position inside that future hour
            const positionInHour = absolutePosition % hourlyLimit;
            // Calculate total delay in milliseconds
            const hourDelayMs = extraHourWindows * 60 * 60 * 1000;
            const spacingDelayMs = positionInHour * delayBetweenSeconds * 1000;
            const totalDelayMs = hourDelayMs + spacingDelayMs;
            // 3. Save the specific Email Job to PostgreSQL as "PENDING"
            const dbJob = await db_1.prisma.emailJob.create({
                data: {
                    campaignId: campaign.id,
                    recipient: recipient,
                    status: 'PENDING',
                    scheduledFor: new Date(Date.now() + totalDelayMs),
                }
            });
            // 4. Pin the ticket to the Redis Corkboard via BullMQ with the exact delay
            await emailQueue_1.emailQueue.add('send-single-email', {
                dbJobId: dbJob.id,
                senderEmail,
                recipient,
                subject,
                body
            }, {
                delay: totalDelayMs,
                jobId: dbJob.id // Prevents duplication
            });
            totalEmailsScheduled++;
        }
        // 5. Update the Redis counter so the next API request knows about these emails!
        await emailQueue_1.redisConnection.incrby(redisKey, recipients.length);
        // Ensure the key automatically deletes itself after 2 hours to save Redis memory
        await emailQueue_1.redisConnection.expire(redisKey, 7200);
        res.json({ message: `Successfully scheduled ${totalEmailsScheduled} emails!` });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to schedule emails" });
    }
});
//# sourceMappingURL=schedule.js.map