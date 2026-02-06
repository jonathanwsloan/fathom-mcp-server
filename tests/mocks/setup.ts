import { vi } from 'vitest';
import type { FathomClient } from '../../src/api/fathom-client.js';

export function createMockClient(): FathomClient {
  return {
    meetings: {
      list: vi.fn(),
      get: vi.fn(),
    },
    recordings: {
      getTranscript: vi.fn(),
      getSummary: vi.fn(),
    },
    teams: {
      listMembers: vi.fn(),
    },
    webhooks: {
      create: vi.fn(),
      delete: vi.fn(),
    },
    request: vi.fn(),
  } as unknown as FathomClient;
}
