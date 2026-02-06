import { describe, it, expect } from 'vitest';
import { ApiKeyProvider } from '../../../src/auth/api-key-provider.js';

describe('ApiKeyProvider', () => {
  it('returns X-Api-Key header', async () => {
    const provider = new ApiKeyProvider('test-api-key-123');
    const headers = await provider.getAuthHeaders();

    expect(headers).toEqual({ 'X-Api-Key': 'test-api-key-123' });
  });

  it('isAuthenticated returns true with key', () => {
    const provider = new ApiKeyProvider('test-key');
    expect(provider.isAuthenticated()).toBe(true);
  });

  it('isAuthenticated returns false with empty key', () => {
    const provider = new ApiKeyProvider('');
    expect(provider.isAuthenticated()).toBe(false);
  });
});
