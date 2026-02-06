import { describe, it, expect } from 'vitest';
import { transformSummary } from '../../../src/transformers/summary.transformer.js';
import { mockSummaryResponse } from '../../mocks/fathom-responses.js';

describe('transformSummary', () => {
  it('transforms summary with structured sections', () => {
    const result = transformSummary(mockSummaryResponse.summary, 'meeting-123', 'Weekly Sync');

    expect(result.meetingId).toBe('meeting-123');
    expect(result.meetingTitle).toBe('Weekly Sync');
    expect(result.summary).toContain('Weekly Team Sync Summary');
  });

  it('extracts key points from markdown', () => {
    const result = transformSummary(mockSummaryResponse.summary, 'meeting-123', 'Weekly Sync');

    expect(result.keyPoints.length).toBeGreaterThan(0);
    expect(result.keyPoints).toContain('Client approved the enterprise plan after demo');
  });

  it('extracts topics from markdown', () => {
    const result = transformSummary(mockSummaryResponse.summary, 'meeting-123', 'Weekly Sync');

    expect(result.topics.length).toBeGreaterThan(0);
    expect(result.topics).toContain('Client Proposal Update');
  });

  it('extracts decisions from markdown', () => {
    const result = transformSummary(mockSummaryResponse.summary, 'meeting-123', 'Weekly Sync');

    expect(result.decisions.length).toBeGreaterThan(0);
    expect(result.decisions).toContain('Move forward with enterprise plan');
  });

  it('handles empty markdown', () => {
    const emptySummary = { template_name: 'Empty', markdown_formatted: '' };
    const result = transformSummary(emptySummary, 'meeting-123', 'Test');

    expect(result.keyPoints).toEqual([]);
    expect(result.topics).toEqual([]);
    expect(result.decisions).toEqual([]);
  });
});
