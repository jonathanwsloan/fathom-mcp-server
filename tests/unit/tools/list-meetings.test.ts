import { describe, it, expect, vi } from 'vitest';
import { handleListMeetings } from '../../../src/tools/handlers/list-meetings.js';
import { createMockClient } from '../../mocks/setup.js';
import { mockMeetingsListResponse } from '../../mocks/fathom-responses.js';

describe('handleListMeetings', () => {
  it('returns transformed meeting list', async () => {
    const client = createMockClient();
    vi.mocked(client.meetings.list).mockResolvedValue(mockMeetingsListResponse);

    const result = await handleListMeetings(client, {});

    expect(result.content).toHaveLength(1);
    expect(result.content[0].type).toBe('text');

    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.meetings).toHaveLength(3);
    expect(parsed.pagination.hasMore).toBe(true);
    expect(parsed.pagination.nextCursor).toBe('cursor-abc');
  });

  it('passes filter params to client', async () => {
    const client = createMockClient();
    vi.mocked(client.meetings.list).mockResolvedValue({ items: [], limit: 20, next_cursor: null });

    await handleListMeetings(client, {
      created_after: '2024-01-01',
      created_before: '2024-02-01',
      limit: 10,
    });

    expect(client.meetings.list).toHaveBeenCalledWith({
      created_after: '2024-01-01',
      created_before: '2024-02-01',
      recorded_by: undefined,
      calendar_invitees: undefined,
      limit: 10,
      cursor: undefined,
    });
  });

  it('returns error on failure', async () => {
    const client = createMockClient();
    vi.mocked(client.meetings.list).mockRejectedValue(new Error('API error'));

    const result = await handleListMeetings(client, {});

    expect('isError' in result && result.isError).toBe(true);
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.error).toBe(true);
  });
});
