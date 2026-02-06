import type { FathomActionItem } from '../types/fathom-api.types.js';
import type { McpActionItem, McpActionItemsResponse } from '../types/mcp-responses.types.js';

export function transformActionItem(
  item: FathomActionItem,
  meetingId: string,
  meetingTitle: string
): McpActionItem {
  return {
    id: item.id,
    meetingId,
    meetingTitle,
    task: item.text,
    assignee: item.assignee,
    dueDate: item.due_date,
    completed: item.completed,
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
