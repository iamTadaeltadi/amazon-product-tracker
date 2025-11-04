import rateLimit from 'express-rate-limit';

export const createLimiter = (windowMs = 60_000, max = 10) =>
  rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false });


