import { readFile, writeFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import type { OAuthTokens } from '../types/auth.types.js';
import { logger } from '../utils/logger.js';

const TOKEN_FILE = '.fathom-tokens.json';

export class FileTokenStore {
  private filePath: string;

  constructor(directory?: string) {
    this.filePath = join(directory || process.cwd(), TOKEN_FILE);
  }

  async save(tokens: OAuthTokens): Promise<void> {
    try {
      await writeFile(this.filePath, JSON.stringify(tokens, null, 2), 'utf-8');
      logger.debug('Tokens saved to file', { path: this.filePath });
    } catch (error) {
      logger.error('Failed to save tokens', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async load(): Promise<OAuthTokens | null> {
    try {
      const content = await readFile(this.filePath, 'utf-8');
      const tokens = JSON.parse(content) as OAuthTokens;
      logger.debug('Tokens loaded from file', { path: this.filePath });
      return tokens;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      logger.error('Failed to load tokens', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async clear(): Promise<void> {
    try {
      await unlink(this.filePath);
      logger.debug('Tokens cleared', { path: this.filePath });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw error;
      }
    }
  }
}
