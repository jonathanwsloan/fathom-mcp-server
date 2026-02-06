import type { AuthConfig, AuthProvider } from '../types/auth.types.js';
import { ApiKeyProvider } from './api-key-provider.js';
import { OAuthProvider } from './oauth-provider.js';
import { FileTokenStore } from './token-store.js';
import { AuthenticationError } from '../utils/error-handler.js';
import { logger } from '../utils/logger.js';

export class AuthManager {
  private provider: AuthProvider;
  private oauthProvider: OAuthProvider | null = null;
  private tokenStore: FileTokenStore | null = null;

  constructor(authConfig: AuthConfig) {
    if (authConfig.method === 'api_key' && authConfig.apiKey) {
      this.provider = new ApiKeyProvider(authConfig.apiKey);
      logger.info('Using API key authentication');
    } else if (authConfig.method === 'oauth' && authConfig.oauth) {
      const oauthProvider = new OAuthProvider(authConfig.oauth);
      this.provider = oauthProvider;
      this.oauthProvider = oauthProvider;
      this.initializeOAuth(oauthProvider);
      logger.info('Using OAuth authentication');
    } else {
      throw new AuthenticationError('Invalid authentication configuration');
    }
  }

  async getAuthHeaders(): Promise<Record<string, string>> {
    return this.provider.getAuthHeaders();
  }

  getProvider(): AuthProvider {
    return this.provider;
  }

  getOAuthProvider(): OAuthProvider | null {
    return this.oauthProvider;
  }

  getTokenStore(): FileTokenStore {
    if (!this.tokenStore) {
      this.tokenStore = new FileTokenStore();
    }
    return this.tokenStore;
  }

  private async initializeOAuth(provider: OAuthProvider): Promise<void> {
    this.tokenStore = new FileTokenStore();
    const tokens = await this.tokenStore.load();
    if (tokens) {
      provider.setTokens(tokens);
      logger.info('Loaded existing OAuth tokens');
    }
  }
}
