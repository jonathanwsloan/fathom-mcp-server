export const CONSTANTS = {
  API_BASE_URL: 'https://api.fathom.ai/external/v1',
  OAUTH_TOKEN_URL: 'https://fathom.video/external/v1/oauth2/token',
  OAUTH_AUTHORIZE_URL: 'https://fathom.video/external/v1/oauth2/authorize',
  RATE_LIMIT_MAX: 60,
  RATE_LIMIT_WINDOW_MS: 60_000,
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  REQUEST_TIMEOUT_MS: 30_000,
  SERVER_NAME: 'fathom-mcp-server',
  SERVER_VERSION: '1.0.0',
} as const;
