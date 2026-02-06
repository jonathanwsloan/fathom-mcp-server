import { z } from 'zod';

export const GetSummaryInputSchema = {
  recording_id: z.string().describe('The recording ID to get the summary for'),
};

export const GetActionItemsInputSchema = {
  recording_id: z.string().optional().describe('Recording ID for a specific meeting, or omit for recent meetings'),
  include_completed: z.boolean().optional().describe('Include completed action items (default: false)'),
  assignee_email: z.string().optional().describe('Filter action items by assignee email'),
};
