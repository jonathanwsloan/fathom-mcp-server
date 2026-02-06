import type { FathomClient } from '../../api/fathom-client.js';
import { transformMeeting } from '../../transformers/meeting.transformer.js';
import { transformTranscript } from '../../transformers/transcript.transformer.js';
import { transformSummary } from '../../transformers/summary.transformer.js';
import { transformActionItems } from '../../transformers/action-items.transformer.js';
import { formatErrorForMcp } from '../../utils/error-handler.js';
import { formatDuration } from '../../utils/date-utils.js';
import type { McpMeeting } from '../../types/mcp-responses.types.js';

interface GetMeetingArgs {
  meeting_id: string;
  include_transcript?: boolean;
  include_summary?: boolean;
  include_action_items?: boolean;
}

export async function handleGetMeeting(client: FathomClient, args: GetMeetingArgs) {
  try {
    const includeTranscript = args.include_transcript ?? true;
    const includeSummary = args.include_summary ?? true;
    const includeActionItems = args.include_action_items ?? true;

    // Fetch meeting with inline data if possible
    const response = await client.meetings.list({
      include_transcript: includeTranscript,
      include_summary: includeSummary,
      include_action_items: includeActionItems,
      limit: 100,
    });

    const meeting = response.items.find(m => m.id === args.meeting_id);
    if (!meeting) {
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ error: true, code: 'NOT_FOUND', message: `Meeting not found: ${args.meeting_id}` }, null, 2) }],
        isError: true,
      };
    }

    const result: McpMeeting = transformMeeting(meeting);
    const recording = meeting.recordings?.[0];
    const durationSeconds = recording?.duration_seconds ?? 0;

    if (includeTranscript && meeting.transcript && meeting.transcript.length > 0) {
      const transcript = transformTranscript(
        meeting.transcript,
        meeting.id,
        meeting.title,
        formatDuration(durationSeconds)
      );
      if (typeof transcript !== 'string') {
        result.transcript = transcript;
      }
    } else if (includeTranscript && recording) {
      try {
        const transcriptResponse = await client.recordings.getTranscript(recording.id);
        const transcript = transformTranscript(
          transcriptResponse.transcript,
          meeting.id,
          meeting.title,
          formatDuration(durationSeconds)
        );
        if (typeof transcript !== 'string') {
          result.transcript = transcript;
        }
      } catch {
        // Transcript not available
      }
    }

    if (includeSummary && meeting.summary) {
      result.summary = transformSummary(meeting.summary, meeting.id, meeting.title);
    } else if (includeSummary && recording) {
      try {
        const summaryResponse = await client.recordings.getSummary(recording.id);
        result.summary = transformSummary(summaryResponse.summary, meeting.id, meeting.title);
      } catch {
        // Summary not available
      }
    }

    if (includeActionItems && meeting.action_items) {
      const actionItemsResult = transformActionItems(meeting.action_items, meeting.id, meeting.title);
      result.actionItems = actionItemsResult.actionItems;
    }

    return {
      content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }],
    };
  } catch (error) {
    return formatErrorForMcp(error);
  }
}
