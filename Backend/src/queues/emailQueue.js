"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailWorker = exports.emailQueue = exports.redisConnection = void 0;
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
const mail_1 = require("../services/mail");
// 1. Connect to our Redis instance (Upstash in production, Docker in dev)
exports.redisConnection = process.env.REDIS_URL
    ? new ioredis_1.default(process.env.REDIS_URL, {
        maxRetriesPerRequest: null,
    })
    : new ioredis_1.default({
        host: 'localhost',
        port: 6379,
        maxRetriesPerRequest: null,
    });
// 2. Create the Queue (The "To-Do List")
// Our Express routes will add emails to this queue.
exports.emailQueue = new bullmq_1.Queue('email-sending-queue', {
    connection: exports.redisConnection,
});
const db_1 = require("../db");
// 3. Create the Worker (The "Background Employee")
exports.emailWorker = new bullmq_1.Worker('email-sending-queue', async (job) => {
    const { senderEmail, recipient, subject, body, dbJobId } = job.data;
    // 1. Double check the DB to ensure it hasn't been cancelled or already sent
    const dbRecord = await db_1.prisma.emailJob.findUnique({ where: { id: dbJobId } });
    if (!dbRecord || dbRecord.status !== 'PENDING') {
        console.log(`[Worker] Skipping job ${dbJobId} - already sent or cancelled.`);
        return; // Skip this job!
    }
    console.log(`[Worker] Picked up job ${dbJobId} for ${recipient}`);
    try {
        // 2. Send the email using our fake Ethereal service
        await (0, mail_1.sendFakeEmail)(senderEmail, recipient, subject, body);
        // 3. Update the PostgreSQL database to mark it as SENT
        await db_1.prisma.emailJob.update({
            where: { id: dbJobId },
            data: {
                status: 'SENT',
                sentAt: new Date()
            }
        });
        console.log(`[Worker] Successfully finished job ${dbJobId}`);
    }
    catch (error) {
        console.error(`[Worker] Failed job ${dbJobId}:`, error);
        // Mark as FAILED in DB
        await db_1.prisma.emailJob.update({
            where: { id: dbJobId },
            data: { status: 'FAILED' }
        });
        throw error; // Let BullMQ know it failed
    }
}, {
    connection: exports.redisConnection,
    concurrency: 1, // We only process 1 email at a time to prevent spamming
});
// Listen for global worker errors
exports.emailWorker.on('error', (err) => {
    console.error('[Worker] Unexpected Error:', err);
});
//# sourceMappingURL=emailQueue.js.map