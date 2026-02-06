import { describe, it, expect, vi } from 'vitest';
import { handleGetTranscript } from '../../../src/tools/handlers/get-transcript.js';
import { createMockClient } from '../../mocks/setup.js';
import { mockTranscriptResponse } from '../../mocks/fathom-responses.js';

describe('handleGetTranscript', () => {
  it('returns formatted transcript by default', async () => {
    const client = createMockClient();
    vi.mocked(client.recordings.getTranscript).mockResolvedValue(mockTranscriptResponse);

    const result = await handleGetTranscript(client, { recording_id: 'rec-456' });

    expect(result.content).toHaveLength(1);
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.segments).toBeDefined();
    expect(parsed.segments.length).toBeGreaterThan(0);
  });

  it('returns raw format when requested', async () => {
    const client = createMockClient();
    vi.mocked(client.recordings.getTranscript).mockResolvedValue(mockTranscriptResponse);

    const result = await handleGetTranscript(client, { recording_id: 'rec-456', format: 'raw' });

    const text = result.content[0].text;
    expect(text).toContain('[00:00:15]');
    expect(text).toContain('Alice Johnson:');
  });

  it('returns markdown format when requested', async () => {
    const client = createMockClient();
    vi.mocked(client.recordings.getTranscript).mockResolvedValue(mockTranscriptResponse);

    const result = await handleGetTranscript(client, { recording_id: 'rec-456', format: 'markdown' });

    const text = result.content[0].text;
    expect(text).toContain('# Transcript:');
    expect(text).toContain('**Alice Johnson**');
  });

  it('returns error on failure', async () => {
    const client = createMockClient();
    vi.mocked(client.recordings.getTranscript).mockRejectedValue(new Error('Not found'));

    const result = await handleGetTranscript(client, { recording_id: 'invalid' });

    expect('isError' in result && result.isError).toBe(true);
  });
});
