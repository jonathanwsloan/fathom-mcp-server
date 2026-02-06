import { describe, it, expect } from 'vitest';
import { transformTranscript } from '../../../src/transformers/transcript.transformer.js';
import { mockTranscriptResponse } from '../../mocks/fathom-responses.js';

const segments = mockTranscriptResponse.transcript;

describe('transformTranscript', () => {
  it('returns structured data in formatted mode', () => {
    const result = transformTranscript(segments, 'meeting-123', 'Weekly Sync', '45 minutes', 'formatted');

    expect(typeof result).toBe('object');
    if (typeof result !== 'string') {
      expect(result.meetingId).toBe('meeting-123');
      expect(result.meetingTitle).toBe('Weekly Sync');
      expect(result.totalDuration).toBe('45 minutes');
      expect(result.segments).toHaveLength(6);
      expect(result.segments[0].speaker).toBe('Alice Johnson');
      expect(result.segments[0].timestamp).toBe('00:00:15');
    }
  });

  it('returns raw text format', () => {
    const result = transformTranscript(segments, 'meeting-123', 'Weekly Sync', '45 minutes', 'raw');

    expect(typeof result).toBe('string');
    if (typeof result === 'string') {
      expect(result).toContain('[00:00:15] Alice Johnson:');
      expect(result).toContain('[00:00:23] Bob Smith:');
    }
  });

  it('returns markdown format', () => {
    const result = transformTranscript(segments, 'meeting-123', 'Weekly Sync', '45 minutes', 'markdown');

    expect(typeof result).toBe('string');
    if (typeof result === 'string') {
      expect(result).toContain('# Transcript: Weekly Sync');
      expect(result).toContain('**Alice Johnson**');
      expect(result).toContain('_(00:00:15)_');
    }
  });

  it('defaults to formatted mode', () => {
    const result = transformTranscript(segments, 'meeting-123', 'Weekly Sync', '45 minutes');

    expect(typeof result).toBe('object');
  });
});
