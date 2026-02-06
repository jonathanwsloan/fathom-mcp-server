import { z } from 'zod';

export const ListMeetingsInputSchema = {
  created_after: z.string().optional().describe('Filter meetings created after this ISO 8601 datetime'),
  created_before: z.string().optional().describe('Filter meetings created before this ISO 8601 datetime'),
  recorded_by: z.array(z.string()).optional().describe('Filter by recorder email addresses'),
  participant_emails: z.array(z.string()).optional().describe('Filter by participant email addresses'),
  limit: z.number().min(1).max(100).optional().describe('Number of results per page (1-100, default 20)'),
  cursor: z.string().optional().describe('Pagination cursor from previous response'),
};

export const GetMeetingInputSchema = {
  meeting_id: z.string().describe('The meeting ID to retrieve'),
  include_transcript: z.boolean().optional().describe('Include transcript data (default: true)'),
  include_summary: z.boolean().optional().describe('Include summary data (default: true)'),
  include_action_items: z.boolean().optional().describe('Include action items (default: true)'),
};

export const SearchMeetingsInputSchema = {
  query: z.string().min(1).describe('Search query to match against meeting titles and participants'),
  created_after: z.string().optional().describe('Filter meetings created after this ISO 8601 datetime'),
  created_before: z.string().optional().describe('Filter meetings created before this ISO 8601 datetime'),
  limit: z.number().min(1).max(50).optional().describe('Maximum results to return (1-50, default 10)'),
};
