import { describe, it, expect } from 'vitest';
import { transformMeeting, transformMeetingList } from '../../../src/transformers/meeting.transformer.js';
import { mockMeeting, mockMeetingsListResponse } from '../../mocks/fathom-responses.js';

describe('transformMeeting', () => {
  it('transforms a FathomMeeting to McpMeeting', () => {
    const result = transformMeeting(mockMeeting);

    expect(result.id).toBe('meeting-123');
    expect(result.title).toBe('Weekly Team Sync');
    expect(result.date).toBe('2024-01-15T10:00:00Z');
    expect(result.duration).toBe('45 minutes');
    expect(result.durationSeconds).toBe(2700);
    expect(result.fathomLink).toBe('https://fathom.video/meeting/123');
  });

  it('extracts participant names', () => {
    const result = transformMeeting(mockMeeting);

    expect(result.participants).toHaveLength(3);
    expect(result.participants[0].name).toBe('Alice Johnson');
    expect(result.participants[0].email).toBe('alice@example.com');
  });

  it('extracts recorder info', () => {
    const result = transformMeeting(mockMeeting);

    expect(result.recorder.name).toBe('Alice Johnson');
    expect(result.recorder.email).toBe('alice@example.com');
  });

  it('counts action items', () => {
    const result = transformMeeting(mockMeeting);
    expect(result.actionItemCount).toBe(3);
  });

  it('handles meeting without recordings', () => {
    const noRecording = { ...mockMeeting, recordings: [] };
    const result = transformMeeting(noRecording);

    expect(result.duration).toBe('0 seconds');
    expect(result.durationSeconds).toBe(0);
  });

  it('handles meeting without action items', () => {
    const noActions = { ...mockMeeting, action_items: undefined };
    const result = transformMeeting(noActions);

    expect(result.actionItemCount).toBe(0);
  });
});

describe('transformMeetingList', () => {
  it('transforms a paginated response', () => {
    const result = transformMeetingList(mockMeetingsListResponse);

    expect(result.meetings).toHaveLength(3);
    expect(result.pagination.hasMore).toBe(true);
    expect(result.pagination.nextCursor).toBe('cursor-abc');
  });

  it('handles last page (no cursor)', () => {
    const lastPage = { ...mockMeetingsListResponse, next_cursor: null };
    const result = transformMeetingList(lastPage);

    expect(result.pagination.hasMore).toBe(false);
    expect(result.pagination.nextCursor).toBeNull();
  });
});
