import type { FathomClient } from '../../api/fathom-client.js';
import type { FathomMeeting } from '../../types/fathom-api.types.js';
import type { McpSearchResponse, McpSearchResult } from '../../types/mcp-responses.types.js';
import { formatErrorForMcp } from '../../utils/error-handler.js';

interface SearchMeetingsArgs {
  query: string;
  created_after?: string;
  created_before?: string;
  limit?: number;
}

function scoreMeeting(meeting: FathomMeeting, query: string): number {
  const lowerQuery = query.toLowerCase();
  let score = 0;

  if (meeting.title.toLowerCase().includes(lowerQuery)) {
    score += 1.0;
  }

  for (const invitee of meeting.calendar_invitees ?? []) {
    if (invitee.name.toLowerCase().includes(lowerQuery)) {
      score += 0.5;
    }
    if (invitee.email?.toLowerCase().includes(lowerQuery)) {
      score += 0.5;
    }
  }

  return score;
}

function getMatchContext(meeting: FathomMeeting, query: string): string {
  const lowerQuery = query.toLowerCase();

  if (meeting.title.toLowerCase().includes(lowerQuery)) {
    return `Title matches: "${meeting.title}"`;
  }

  for (const invitee of meeting.calendar_invitees ?? []) {
    if (invitee.name.toLowerCase().includes(lowerQuery)) {
      return `Participant matches: ${invitee.name}`;
    }
  }

  return `Meeting: "${meeting.title}"`;
}

export async function handleSearchMeetings(client: FathomClient, args: SearchMeetingsArgs) {
  try {
    const limit = args.limit ?? 10;

    const response = await client.meetings.list({
      created_after: args.created_after,
      created_before: args.created_before,
      limit: 100,
    });

    const scored = response.items
      .map(meeting => ({
        meeting,
        score: scoreMeeting(meeting, args.query),
      }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    const results: McpSearchResult[] = scored.map(({ meeting, score }) => ({
      id: String(meeting.recording_id),
      title: meeting.title,
      date: meeting.created_at,
      relevanceScore: Math.min(score, 1),
      matchContext: getMatchContext(meeting, args.query),
    }));

    const result: McpSearchResponse = {
      query: args.query,
      results,
      totalMatches: results.length,
    };

    return {
      content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }],
    };
  } catch (error) {
    return formatErrorForMcp(error);
  }
}
