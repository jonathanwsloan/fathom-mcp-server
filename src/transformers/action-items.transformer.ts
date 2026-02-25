import type { FathomActionItem } from '../types/fathom-api.types.js';
import type { McpActionItem, McpActionItemsResponse } from '../types/mcp-responses.types.js';

export function transformActionItem(
  item: FathomActionItem,
  meetingId: string,
  meetingTitle: string
): McpActionItem {
  return {
    id: item.recording_playback_url ?? '',
    meetingId,
    meetingTitle,
    task: item.description,
    assignee: item.assignee?.email,
    assigneeName: item.assignee?.name,
    completed: item.completed,
    timestamp: item.recording_timestamp,
    playbackUrl: item.recording_playback_url,
  };
}

export function transformActionItems(
  items: FathomActionItem[],
  meetingId: string,
  meetingTitle: string
): McpActionItemsResponse {
  const actionItems = items.map(item => transformActionItem(item, meetingId, meetingTitle));
  return {
    actionItems,
    total: actionItems.length,
  };
}
