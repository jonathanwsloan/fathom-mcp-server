import { describe, it, expect } from 'vitest';
import { AuthManager } from '../../../src/auth/auth-manager.js';
import { ApiKeyProvider } from '../../../src/auth/api-key-provider.js';
import { OAuthProvider } from '../../../src/auth/oauth-provider.js';
import type { AuthConfig } from '../../../src/types/auth.types.js';

describe('AuthManager', () => {
  it('creates ApiKeyProvider for api_key auth', () => {
    const auth: AuthConfig = { method: 'api_key', apiKey: 'test-key' };

    const manager = new AuthManager(auth);
    expect(manager.getProvider()).toBeInstanceOf(ApiKeyProvider);
  });

  it('creates OAuthProvider for oauth auth', () => {
    const auth: AuthConfig = {
      method: 'oauth',
      oauth: {
        clientId: 'client-id',
        clientSecret: 'client-secret',
        redirectUri: 'http://localhost:3000/callback',
      },
    };

    const manager = new AuthManager(auth);
    expect(manager.getProvider()).toBeInstanceOf(OAuthProvider);
  });

  it('returns auth headers from provider', async () => {
    const auth: AuthConfig = { method: 'api_key', apiKey: 'my-key' };

    const manager = new AuthManager(auth);
    const headers = await manager.getAuthHeaders();
    expect(headers).toEqual({ 'X-Api-Key': 'my-key' });
  });

  it('throws on invalid auth configuration', () => {
    const auth: AuthConfig = { method: 'api_key' };

    expect(() => new AuthManager(auth)).toThrow();
  });
});
