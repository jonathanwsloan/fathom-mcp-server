import { CONSTANTS } from '../config/constants.js';
import { logger } from '../utils/logger.js';

export class RateLimiter {
  private requests: number[] = [];
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests?: number, windowMs?: number) {
    this.maxRequests = maxRequests ?? CONSTANTS.RATE_LIMIT_MAX;
    this.windowMs = windowMs ?? CONSTANTS.RATE_LIMIT_WINDOW_MS;
  }

  async throttle(): Promise<void> {
    const now = Date.now();
    this.requests = this.requests.filter(t => now - t < this.windowMs);

    if (this.requests.length >= this.maxRequests) {
      const oldest = Math.min(...this.requests);
      const waitTime = this.windowMs - (now - oldest);
      logger.warn('Rate limit reached, waiting', { waitMs: waitTime });
      await this.delay(waitTime);
      return this.throttle();
    }

    this.requests.push(now);
  }

  getRemainingRequests(): number {
    const now = Date.now();
    this.requests = this.requests.filter(t => now - t < this.windowMs);
    return this.maxRequests - this.requests.length;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
