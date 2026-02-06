import { describe, it, expect, vi } from 'vitest';
import { handleSearchMeetings } from '../../../src/tools/handlers/search-meetings.js';
import { createMockClient } from '../../mocks/setup.js';
import { mockMeetingsListResponse } from '../../mocks/fathom-responses.js';

describe('handleSearchMeetings', () => {
  it('finds meetings matching title', async () => {
    const client = createMockClient();
    vi.mocked(client.meetings.list).mockResolvedValue(mockMeetingsListResponse);

    const result = await handleSearchMeetings(client, { query: 'Budget' });

    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.query).toBe('Budget');
    expect(parsed.results.length).toBeGreaterThan(0);
    expect(parsed.results[0].title).toBe('Q1 Budget Review');
  });

  it('finds meetings matching participant name', async () => {
    const client = createMockClient();
    vi.mocked(client.meetings.list).mockResolvedValue(mockMeetingsListResponse);

    const result = await handleSearchMeetings(client, { query: 'Diana' });

    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.results.length).toBeGreaterThan(0);
  });

  it('returns empty results for no match', async () => {
    const client = createMockClient();
    vi.mocked(client.meetings.list).mockResolvedValue(mockMeetingsListResponse);

    const result = await handleSearchMeetings(client, { query: 'nonexistent' });

    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.results).toHaveLength(0);
    expect(parsed.totalMatches).toBe(0);
  });

  it('respects limit parameter', async () => {
    const client = createMockClient();
    vi.mocked(client.meetings.list).mockResolvedValue(mockMeetingsListResponse);

    const result = await handleSearchMeetings(client, { query: 'Alice', limit: 1 });

    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.results.length).toBeLessThanOrEqual(1);
  });

  it('returns error on failure', async () => {
    const client = createMockClient();
    vi.mocked(client.meetings.list).mockRejectedValue(new Error('API error'));

    const result = await handleSearchMeetings(client, { query: 'test' });

    expect('isError' in result && result.isError).toBe(true);
  });
});
