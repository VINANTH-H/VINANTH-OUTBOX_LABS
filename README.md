# OutboxLabs Email Scheduler

A full-stack, distributed email scheduling engine and premium frontend dashboard. This project was built to transition from traditional Mongoose/JS stacks to a highly reliable Prisma/PostgreSQL and Redis/BullMQ architecture.

---

## 1. How to Run Locally

### Prerequisites
- Node.js
- Docker Desktop (for PostgreSQL & Redis)

### Step 1: Start the Infrastructure (Docker)
Ensure Docker Desktop is running, then spin up the database and queue:
```bash
docker run --name reachinbox_postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres
docker run --name reachinbox_redis -p 6379:6379 -d redis redis-server --appendonly yes
```

### Step 2: Set up Environment Variables & Ethereal Email
In the `/backend` folder, create a `.env` file with the following:
```env
PORT=5000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/reachinbox_db?schema=public"

# Ethereal Email Credentials (Generate free at https://ethereal.email)
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=your_ethereal_user@ethereal.email
SMTP_PASS=your_ethereal_password
```
*(In the `/frontend` folder, the `.env` should contain your Google OAuth Client ID as `VITE_GOOGLE_CLIENT_ID`).*

### Step 3: Start the Backend
Open a terminal in the `/backend` directory:
```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

### Step 4: Start the Frontend
Open a terminal in the `/frontend` directory:
```bash
npm install
npm run dev
```
Open your browser to `http://localhost:5173`. 

### 🔑 Demo Credentials (Email/Password Login)
The application fully supports real Google OAuth (recommended). However, for ease of demo and testing purposes, we have also enabled a mock email/password login option. You can log in directly using:
* **Email:** `admin@outboxlabs.io`
* **Password:** `password123`

---

## 2. Architecture Overview

### How Scheduling Works
When a user schedules a batch of emails, the Express backend immediately saves all emails to PostgreSQL with a `"PENDING"` status. It then iterates through the emails, calculates the exact delay needed for each based on the user's input, and adds them to a **BullMQ** queue. BullMQ uses Redis Sorted Sets to store the jobs, using exact UNIX timestamps as the score. A BullMQ Worker continuously polls this set and instantly executes jobs the moment their timestamp becomes past due.

### How Persistence on Restart is Handled
We start the Redis Docker container with the `--appendonly yes` flag (AOF). When BullMQ schedules a job in Redis RAM, Redis instantly appends the log to a physical `.aof` file on the hard drive. If the backend or computer crashes mid-send, the RAM is wiped, but the hard drive survives. Upon restart, Redis reads the `.aof` file, completely rebuilds the RAM state, and BullMQ instantly fires off any emails that became overdue while the server was down. 

### How Rate Limiting & Concurrency are Implemented
- **Concurrency**: The BullMQ Worker is strictly set to `concurrency: 1`. This ensures we do not spam the SMTP server and emails are processed strictly one at a time.
- **Rate Limiting**: To enforce the "Hourly Limit", we use Redis string keys with an expiration time (TTL) to track how many emails a specific sender has queued within the current hour window (e.g. `rate_limit:sender@email.com:450000th_hour`). If the limit is 50, and the user schedules 60, the backend's Math logic detects the overflow and automatically adds an extra `+1 hour` (3,600,000ms) delay to the remaining 10 emails before handing them to BullMQ.

---

## 3. Features Implemented

### Backend
- **Scheduler**: A Prisma + PostgreSQL database to persistently store Campaigns and EmailJobs.
- **Persistence**: Redis AOF integration to prevent job loss during crashes.
- **Rate Limiting**: Dynamic millisecond delay calculation using Redis memory counters to enforce hourly limits.
- **Concurrency**: Singleton BullMQ workers strictly constrained to process jobs one by one.

### Frontend
- **Login**: Secure Google OAuth authentication flow using `@react-oauth/google`.
- **Dashboard**: Pixel-perfect implementation of Figma designs featuring Dark Mode and sleek glassmorphism.
- **Compose**: Rich text editor capable of extracting recipient emails from uploaded CSV files, and converting Image attachments to Base64 payloads for the database.
- **Tables**: Live-updating "Scheduled" and "Sent" tables that fetch real data from the Express API to display PENDING and SENT statuses.

---

## 4. Assumptions & Technical Trade-offs

1. **File Attachments (Base64 vs Object Storage)**: To streamline the local setup and avoid requiring AWS S3 buckets for reviewers, file attachments are converted to Base64 on the frontend and stored within a PostgreSQL `Json` column. In a true production environment, this would be decoupled into a dedicated Blob Storage service (S3) to optimize database size and query speeds.
2. **Missing Pagination**: The dashboard tables currently fetch all scheduled emails from the backend at once. While this works flawlessly for demo purposes, a production-scale application with millions of rows would implement cursor-based pagination via Prisma to ensure the API remains highly performant and memory-efficient.
