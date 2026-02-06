import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RateLimiter } from '../../../src/api/rate-limiter.js';

describe('RateLimiter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('allows requests under the limit', async () => {
    const limiter = new RateLimiter(5, 1000);

    for (let i = 0; i < 5; i++) {
      await limiter.throttle();
    }

    expect(limiter.getRemainingRequests()).toBe(0);
  });

  it('reports remaining requests correctly', async () => {
    const limiter = new RateLimiter(10, 1000);

    await limiter.throttle();
    await limiter.throttle();

    expect(limiter.getRemainingRequests()).toBe(8);
  });

  it('clears old requests after window', async () => {
    const limiter = new RateLimiter(2, 1000);

    await limiter.throttle();
    await limiter.throttle();
    expect(limiter.getRemainingRequests()).toBe(0);

    vi.advanceTimersByTime(1001);
    expect(limiter.getRemainingRequests()).toBe(2);
  });

  it('uses default CONSTANTS values when no args provided', () => {
    const limiter = new RateLimiter();
    expect(limiter.getRemainingRequests()).toBe(60);
  });
});
