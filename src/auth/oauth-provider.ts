import type { AuthProvider, OAuthConfig, OAuthTokens } from '../types/auth.types.js';
import { CONSTANTS } from '../config/constants.js';
import { AuthenticationError } from '../utils/error-handler.js';

export class OAuthProvider implements AuthProvider {
  private tokens: OAuthTokens | null = null;

  constructor(private config: OAuthConfig) {}

  async getAuthHeaders(): Promise<Record<string, string>> {
    if (!this.tokens) {
      throw new AuthenticationError('No OAuth tokens available. Complete the OAuth flow first.');
    }

    if (this.isTokenExpired()) {
      await this.refresh();
    }

    return { Authorization: `Bearer ${this.tokens.accessToken}` };
  }

  isAuthenticated(): boolean {
    return this.tokens !== null && !this.isTokenExpired();
  }

  setTokens(tokens: OAuthTokens): void {
    this.tokens = tokens;
  }

  getTokens(): OAuthTokens | null {
    return this.tokens;
  }

  async refresh(): Promise<void> {
    if (!this.tokens?.refreshToken) {
      throw new AuthenticationError('No refresh token available');
    }

    const response = await fetch(CONSTANTS.OAUTH_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: this.tokens.refreshToken,
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
      }),
    });

    if (!response.ok) {
      throw new AuthenticationError(`Token refresh failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as {
      access_token: string;
      refresh_token: string;
      expires_in: number;
      token_type: string;
    };

    this.tokens = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: Date.now() + data.expires_in * 1000,
      tokenType: data.token_type,
    };
  }

  async exchangeCode(code: string): Promise<OAuthTokens> {
    const response = await fetch(CONSTANTS.OAUTH_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: this.config.redirectUri,
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new AuthenticationError(`Token exchange failed: ${response.status} ${body}`);
    }

    const data = await response.json() as {
      access_token: string;
      refresh_token: string;
      expires_in: number;
      token_type: string;
    };

    const tokens: OAuthTokens = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: Date.now() + data.expires_in * 1000,
      tokenType: data.token_type,
    };

    this.tokens = tokens;
    return tokens;
  }

  getConfig(): OAuthConfig {
    return this.config;
  }

  private isTokenExpired(): boolean {
    if (!this.tokens) return true;
    // Consider expired 60 seconds before actual expiry
    return Date.now() >= this.tokens.expiresAt - 60_000;
  }
}
