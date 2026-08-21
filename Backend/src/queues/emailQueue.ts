import { Queue, Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { sendFakeEmail } from '../services/mail';

// 1. Connect to our Redis instance (Upstash in production, Docker in dev)
export const redisConnection = process.env.REDIS_URL
  ? new IORedis(process.env.REDIS_URL, {
      maxRetriesPerRequest: null,
    })
  : new IORedis({
      host: 'localhost',
      port: 6379,
      maxRetriesPerRequest: null,
    });

// 2. Create the Queue (The "To-Do List")
// Our Express routes will add emails to this queue.
export const emailQueue = new Queue('email-sending-queue', {
  connection: redisConnection,
});

import { prisma } from '../db';

// 3. Create the Worker (The "Background Employee")
export const emailWorker = new Worker('email-sending-queue', async (job: Job) => {
  const { senderEmail, recipient, subject, body, dbJobId } = job.data;

  // 1. Double check the DB to ensure it hasn't been cancelled or already sent
  const dbRecord = await prisma.emailJob.findUnique({ where: { id: dbJobId } });
  
  if (!dbRecord || dbRecord.status !== 'PENDING') {
    console.log(`[Worker] Skipping job ${dbJobId} - already sent or cancelled.`);
    return; // Skip this job!
  }

  console.log(`[Worker] Picked up job ${dbJobId} for ${recipient}`);

  try {
    // 2. Send the email using our fake Ethereal service
    await sendFakeEmail(senderEmail, recipient, subject, body);
    
    // 3. Update the PostgreSQL database to mark it as SENT
    await prisma.emailJob.update({
      where: { id: dbJobId },
      data: {
        status: 'SENT',
        sentAt: new Date()
      }
    });

    console.log(`[Worker] Successfully finished job ${dbJobId}`);
  } catch (error) {
    console.error(`[Worker] Failed job ${dbJobId}:`, error);
    
    // Mark as FAILED in DB
    await prisma.emailJob.update({
      where: { id: dbJobId },
      data: { status: 'FAILED' }
    });

    throw error; // Let BullMQ know it failed
  }
}, {
  connection: redisConnection,
  concurrency: 1, // We only process 1 email at a time to prevent spamming
});

// Listen for global worker errors
emailWorker.on('error', (err) => {
  console.error('[Worker] Unexpected Error:', err);
});
