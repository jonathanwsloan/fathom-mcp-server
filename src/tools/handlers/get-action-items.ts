import type { FathomClient } from '../../api/fathom-client.js';
import { transformActionItems } from '../../transformers/action-items.transformer.js';
import { formatErrorForMcp } from '../../utils/error-handler.js';
import type { McpActionItemsResponse } from '../../types/mcp-responses.types.js';

interface GetActionItemsArgs {
  recording_id?: string;
  include_completed?: boolean;
  assignee_email?: string;
}

export async function handleGetActionItems(client: FathomClient, args: GetActionItemsArgs) {
  try {
    const response = await client.meetings.list({
      include_action_items: true,
      limit: args.recording_id ? 100 : 20,
    });

    const allActionItems: McpActionItemsResponse = {
      actionItems: [],
      total: 0,
    };

    for (const meeting of response.items) {
      if (args.recording_id) {
        const hasRecording = meeting.recordings?.some(r => r.id === args.recording_id);
        if (!hasRecording) continue;
      }

      if (!meeting.action_items || meeting.action_items.length === 0) continue;

      const transformed = transformActionItems(meeting.action_items, meeting.id, meeting.title);

      allActionItems.actionItems.push(...transformed.actionItems);
    }

    // Filter by completed status
    if (!args.include_completed) {
      allActionItems.actionItems = allActionItems.actionItems.filter(item => !item.completed);
    }

    // Filter by assignee
    if (args.assignee_email) {
      const email = args.assignee_email.toLowerCase();
      allActionItems.actionItems = allActionItems.actionItems.filter(
        item => item.assignee?.toLowerCase() === email
      );
    }

    allActionItems.total = allActionItems.actionItems.length;

    return {
      content: [{ type: 'text' as const, text: JSON.stringify(allActionItems, null, 2) }],
    };
  } catch (error) {
    return formatErrorForMcp(error);
  }
}
