import { Router, Request, Response } from 'express';
import { prisma } from '../db';

export const emailsRouter = Router();

// GET /api/emails/scheduled
emailsRouter.get('/scheduled', async (req: Request, res: Response) => {
  try {
    const scheduledEmails = await prisma.emailJob.findMany({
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
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch scheduled emails" });
  }
});

// GET /api/emails/sent
emailsRouter.get('/sent', async (req: Request, res: Response) => {
  try {
    const sentEmails = await prisma.emailJob.findMany({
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
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch sent emails" });
  }
});
