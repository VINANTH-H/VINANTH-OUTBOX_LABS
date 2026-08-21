import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
export declare const redisConnection: IORedis<"legacy">;
export declare const emailQueue: Queue<any, any, string, any, any, string, import("bullmq").RedisQueueBackend>;
export declare const emailWorker: Worker<any, any, string, import("bullmq").RedisQueueBackend>;
//# sourceMappingURL=emailQueue.d.ts.map