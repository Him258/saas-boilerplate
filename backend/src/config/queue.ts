const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

// Parse Redis URL for BullMQ connection options
const url = new URL(REDIS_URL);

export const queueConnectionOptions = {
  host: url.hostname || 'localhost',
  port: parseInt(url.port || '6379'),
  password: url.password || undefined,
  maxRetriesPerRequest: null, // mandatory requirement for BullMQ
};

console.log(`🔌 Redis connection options for BullMQ configured for host: ${queueConnectionOptions.host}`);
