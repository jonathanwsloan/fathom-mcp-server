import dotenv from 'dotenv';
import type { AppConfig } from '../types/config.types.js';
import type { AuthConfig } from '../types/auth.types.js';

export function loadConfig(): AppConfig {
  dotenv.config();

  const apiKey = process.env.FATHOM_API_KEY;
  const oauthClientId = process.env.FATHOM_OAUTH_CLIENT_ID;
  const oauthClientSecret = process.env.FATHOM_OAUTH_CLIENT_SECRET;
  const oauthRedirectUri = process.env.FATHOM_OAUTH_REDIRECT_URI;

  const transport = (process.env.TRANSPORT || 'stdio') as AppConfig['transport'];
  if (transport !== 'stdio' && transport !== 'http') {
    throw new Error(`Invalid TRANSPORT: ${transport}. Must be 'stdio' or 'http'.`);
  }

  let auth: AuthConfig | undefined;

  if (apiKey) {
    auth = {
      method: 'api_key',
      apiKey,
    };
  } else if (oauthClientId && oauthClientSecret) {
    auth = {
      method: 'oauth',
      oauth: {
        clientId: oauthClientId,
        clientSecret: oauthClientSecret,
        redirectUri: oauthRedirectUri || 'http://localhost:3000/callback',
      },
    };
  } else if (transport !== 'http') {
    throw new Error(
      'No authentication configured. Set FATHOM_API_KEY for API key auth, ' +
      'or FATHOM_OAUTH_CLIENT_ID and FATHOM_OAUTH_CLIENT_SECRET for OAuth.'
    );
  }

  const logLevel = (process.env.LOG_LEVEL || 'info') as AppConfig['logLevel'];
  const validLogLevels = ['debug', 'info', 'warn', 'error'];
  if (!validLogLevels.includes(logLevel)) {
    throw new Error(`Invalid LOG_LEVEL: ${logLevel}. Must be one of: ${validLogLevels.join(', ')}`);
  }

  const nodeEnv = (process.env.NODE_ENV || 'development') as AppConfig['nodeEnv'];
  if (nodeEnv !== 'development' && nodeEnv !== 'production') {
    throw new Error(`Invalid NODE_ENV: ${nodeEnv}. Must be 'development' or 'production'.`);
  }

  const port = parseInt(process.env.PORT || '3000', 10);
  if (isNaN(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT: ${process.env.PORT}. Must be a valid port number (1-65535).`);
  }

  return { auth, logLevel, nodeEnv, transport, port };
}
