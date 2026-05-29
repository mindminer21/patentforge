import rateLimit from 'express-rate-limit';

export const rateLimitMiddleware = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
});

export const generationRateLimitMiddleware = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
});
