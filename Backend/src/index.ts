import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables (like passwords and ports) from a .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

import { scheduleRouter } from './routes/schedule';
import { emailsRouter } from './routes/emails';

// API Routes
app.use('/api/schedule', scheduleRouter);
app.use('/api/emails', emailsRouter);

// A simple test route
app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'ReachInbox Scheduler API is running!' });
});

// Start the server (and initialize the queue workers!)
import './queues/emailQueue';

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
