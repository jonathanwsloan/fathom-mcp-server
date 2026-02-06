export type AuthMethod = 'api_key' | 'oauth';

export interface AuthConfig {
  method: AuthMethod;
  apiKey?: string;
  oauth?: OAuthConfig;
}

export interface OAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface OAuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  tokenType: string;
}

export interface AuthProvider {
  getAuthHeaders(): Promise<Record<string, string>>;
  isAuthenticated(): boolean;
}
