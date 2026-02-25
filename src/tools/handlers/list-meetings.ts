import type { FathomClient } from '../../api/fathom-client.js';
import { transformMeetingList } from '../../transformers/meeting.transformer.js';
import { formatErrorForMcp } from '../../utils/error-handler.js';

interface ListMeetingsArgs {
  created_after?: string;
  created_before?: string;
  recorded_by?: string[];
  participant_emails?: string[];
  limit?: number;
  cursor?: string;
}

export async function handleListMeetings(client: FathomClient, args: ListMeetingsArgs) {
  try {
    const response = await client.meetings.list({
      created_after: args.created_after,
      created_before: args.created_before,
      recorded_by: args.recorded_by,
      calendar_invitees: args.participant_emails,
      limit: args.limit,
      cursor: args.cursor,
      include_summary: true,
      include_action_items: true,
    });

    const result = transformMeetingList(response);
    return {
      content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }],
    };
  } catch (error) {
    return formatErrorForMcp(error);
  }
}
