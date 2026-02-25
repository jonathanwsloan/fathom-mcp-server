import type { FathomMeeting, FathomListMeetingsResponse } from '../types/fathom-api.types.js';
import type { McpMeeting, McpListMeetingsResponse, McpParticipant } from '../types/mcp-responses.types.js';
import { formatDuration } from '../utils/date-utils.js';

export function transformMeeting(meeting: FathomMeeting): McpMeeting {
  const recorder = meeting.recorded_by ?? { name: 'Unknown', email: '' };

  const startMs = meeting.recording_start_time ? new Date(meeting.recording_start_time).getTime() : 0;
  const endMs = meeting.recording_end_time ? new Date(meeting.recording_end_time).getTime() : 0;
  const durationSeconds = startMs && endMs ? Math.round((endMs - startMs) / 1000) : 0;

  const participants: McpParticipant[] = (meeting.calendar_invitees ?? []).map(p => ({
    name: p.name,
    email: p.email,
  }));

  return {
    id: String(meeting.recording_id),
    title: meeting.title,
    date: meeting.created_at,
    duration: formatDuration(durationSeconds),
    durationSeconds,
    participants,
    recorder: { name: recorder.name, email: recorder.email },
    fathomLink: meeting.url ?? '',
    hasSummary: !!meeting.default_summary,
    hasTranscript: !!meeting.transcript && meeting.transcript.length > 0,
    actionItemCount: meeting.action_items?.length ?? 0,
  };
}

export function transformMeetingList(response: FathomListMeetingsResponse): McpListMeetingsResponse {
  return {
    meetings: response.items.map(transformMeeting),
    pagination: {
      hasMore: response.next_cursor !== null,
      nextCursor: response.next_cursor,
    },
  };
}
