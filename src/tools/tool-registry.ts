import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { FathomClient } from '../api/fathom-client.js';
import { ListMeetingsInputSchema, GetMeetingInputSchema, SearchMeetingsInputSchema } from './schemas/meeting.schemas.js';
import { GetTranscriptInputSchema } from './schemas/transcript.schemas.js';
import { GetSummaryInputSchema, GetActionItemsInputSchema } from './schemas/summary.schemas.js';
import { handleListMeetings } from './handlers/list-meetings.js';
import { handleGetMeeting } from './handlers/get-meeting.js';
import { handleGetTranscript } from './handlers/get-transcript.js';
import { handleGetSummary } from './handlers/get-summary.js';
import { handleSearchMeetings } from './handlers/search-meetings.js';
import { handleGetActionItems } from './handlers/get-action-items.js';

export function registerTools(server: McpServer, client: FathomClient): void {
  server.registerTool(
    'fathom_list_meetings',
    {
      description: 'List Fathom meetings with optional filters for date range, recorder, and participants. Returns paginated results.',
      inputSchema: ListMeetingsInputSchema,
    },
    async (args) => {
      return handleListMeetings(client, args);
    }
  );

  server.registerTool(
    'fathom_get_meeting',
    {
      description: 'Get detailed information for a specific Fathom meeting, including transcript, summary, and action items.',
      inputSchema: GetMeetingInputSchema,
    },
    async (args) => {
      return handleGetMeeting(client, args);
    }
  );

  server.registerTool(
    'fathom_get_transcript',
    {
      description: 'Get the full transcript for a Fathom recording. Supports raw, formatted, and markdown output formats.',
      inputSchema: GetTranscriptInputSchema,
    },
    async (args) => {
      return handleGetTranscript(client, args);
    }
  );

  server.registerTool(
    'fathom_get_summary',
    {
      description: 'Get the AI-generated summary for a Fathom recording, including key points, topics, and decisions.',
      inputSchema: GetSummaryInputSchema,
    },
    async (args) => {
      return handleGetSummary(client, args);
    }
  );

  server.registerTool(
    'fathom_search_meetings',
    {
      description: 'Search across Fathom meetings by keywords. Matches against meeting titles and participant names.',
      inputSchema: SearchMeetingsInputSchema,
    },
    async (args) => {
      return handleSearchMeetings(client, args);
    }
  );

  server.registerTool(
    'fathom_get_action_items',
    {
      description: 'Get action items from Fathom meetings. Can filter by specific recording, completion status, or assignee.',
      inputSchema: GetActionItemsInputSchema,
    },
    async (args) => {
      return handleGetActionItems(client, args);
    }
  );
}
