import Bull from 'bull';

export const patentQueue = new Bull('patent-generation', process.env.REDIS_URL || 'redis://localhost:6379');
