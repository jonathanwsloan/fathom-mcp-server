import type { AuthConfig } from './auth.types.js';

export interface AppConfig {
  auth?: AuthConfig;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  nodeEnv: 'development' | 'production';
  transport: 'stdio' | 'http';
  port: number;
}
