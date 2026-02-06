import { ApiKeyProvider } from '../auth/api-key-provider.js';
import { CONSTANTS } from '../config/constants.js';
import { logger } from '../utils/logger.js';
import {
  AuthenticationError,
  RateLimitError,
  NotFoundError,
  ApiError,
} from '../utils/error-handler.js';
import { RateLimiter } from './rate-limiter.js';
import { buildUrl, buildHeaders } from './request-builder.js';
import { MeetingsEndpoint } from './endpoints/meetings.js';
import { RecordingsEndpoint } from './endpoints/recordings.js';
import { TeamsEndpoint } from './endpoints/teams.js';
import { WebhooksEndpoint } from './endpoints/webhooks.js';
interface HasAuthHeaders {
  getAuthHeaders(): Promise<Record<string, string>>;
}

const MAX_RETRIES = 3;

export class FathomClient {
  private rateLimiter: RateLimiter;
  private authProvider: HasAuthHeaders;

  public readonly meetings: MeetingsEndpoint;
  public readonly recordings: RecordingsEndpoint;
  public readonly teams: TeamsEndpoint;
  public readonly webhooks: WebhooksEndpoint;

  constructor(authProvider: HasAuthHeaders) {
    this.authProvider = authProvider;
    this.rateLimiter = new RateLimiter();

    this.meetings = new MeetingsEndpoint(this);
    this.recordings = new RecordingsEndpoint(this);
    this.teams = new TeamsEndpoint(this);
    this.webhooks = new WebhooksEndpoint(this);
  }

  static fromApiKey(apiKey: string): FathomClient {
    return new FathomClient(new ApiKeyProvider(apiKey));
  }

  async request<T>(
    method: string,
    path: string,
    options?: {
      queryParams?: Record<string, string | string[] | undefined>;
      body?: unknown;
    }
  ): Promise<T> {
    let lastError: unknown;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      await this.rateLimiter.throttle();

      const url = buildUrl(path, options?.queryParams);
      const authHeaders = await this.authProvider.getAuthHeaders();
      const headers = buildHeaders(authHeaders);

      logger.debug('API request', { method, url, attempt });

      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), CONSTANTS.REQUEST_TIMEOUT_MS);

        const response = await fetch(url, {
          method,
          headers,
          body: options?.body ? JSON.stringify(options.body) : undefined,
          signal: controller.signal,
        });

        clearTimeout(timeout);

        if (response.ok) {
          const data = await response.json() as T;
          return data;
        }

        const errorBody = await response.text().catch(() => '');

        if (response.status === 401) {
          throw new AuthenticationError('Invalid or expired credentials', {
            status: response.status,
            body: errorBody,
          });
        }

        if (response.status === 404) {
          throw new NotFoundError('Resource', path, { body: errorBody });
        }

        if (response.status === 429) {
          const retryAfter = parseInt(response.headers.get('retry-after') || '10', 10);
          if (attempt < MAX_RETRIES) {
            const backoff = retryAfter * 1000 * Math.pow(2, attempt);
            logger.warn('Rate limited, retrying', { attempt, backoffMs: backoff });
            await new Promise(resolve => setTimeout(resolve, backoff));
            lastError = new RateLimitError(retryAfter);
            continue;
          }
          throw new RateLimitError(retryAfter);
        }

        if (response.status >= 500) {
          if (attempt < MAX_RETRIES) {
            const backoff = 1000 * Math.pow(2, attempt);
            logger.warn('Server error, retrying', { attempt, status: response.status, backoffMs: backoff });
            await new Promise(resolve => setTimeout(resolve, backoff));
            lastError = new ApiError(`Server error: ${response.statusText}`, response.status, { body: errorBody });
            continue;
          }
          throw new ApiError(`Server error: ${response.statusText}`, response.status, { body: errorBody });
        }

        throw new ApiError(`HTTP ${response.status}: ${response.statusText}`, response.status, { body: errorBody });
      } catch (error) {
        if (error instanceof AuthenticationError || error instanceof NotFoundError || error instanceof RateLimitError || error instanceof ApiError) {
          throw error;
        }

        if (error instanceof DOMException && error.name === 'AbortError') {
          if (attempt < MAX_RETRIES) {
            logger.warn('Request timeout, retrying', { attempt });
            lastError = error;
            continue;
          }
          throw new ApiError('Request timed out', 408);
        }

        throw new ApiError(
          error instanceof Error ? error.message : 'Unknown error',
          0,
          { originalError: String(error) }
        );
      }
    }

    throw lastError;
  }
}
