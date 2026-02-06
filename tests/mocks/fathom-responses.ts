import type {
  FathomMeeting,
  FathomListMeetingsResponse,
  FathomTranscriptResponse,
  FathomSummaryResponse,
  FathomActionItem,
  FathomListTeamMembersResponse,
} from '../../src/types/fathom-api.types.js';

export const mockActionItems: FathomActionItem[] = [
  {
    id: 'action-1',
    text: 'Send updated proposal to client',
    assignee: 'bob@example.com',
    due_date: '2024-01-20',
    completed: false,
  },
  {
    id: 'action-2',
    text: 'Schedule follow-up demo',
    assignee: 'alice@example.com',
    due_date: '2024-01-22',
    completed: false,
  },
  {
    id: 'action-3',
    text: 'Update project timeline document',
    assignee: 'bob@example.com',
    completed: true,
  },
];

export const mockMeeting: FathomMeeting = {
  id: 'meeting-123',
  title: 'Weekly Team Sync',
  created_at: '2024-01-15T10:00:00Z',
  recordings: [
    {
      id: 'rec-456',
      duration_seconds: 2700,
      start_time: '2024-01-15T10:00:00Z',
      recorded_by: { name: 'Alice Johnson', email: 'alice@example.com' },
    },
  ],
  calendar_invitees: [
    { name: 'Alice Johnson', email: 'alice@example.com' },
    { name: 'Bob Smith', email: 'bob@example.com' },
    { name: 'Charlie Brown', email: 'charlie@example.com' },
  ],
  fathom_link: 'https://fathom.video/meeting/123',
  action_items: mockActionItems,
};

export const mockMeeting2: FathomMeeting = {
  id: 'meeting-456',
  title: 'Q1 Budget Review',
  created_at: '2024-01-10T14:00:00Z',
  recordings: [
    {
      id: 'rec-789',
      duration_seconds: 3600,
      start_time: '2024-01-10T14:00:00Z',
      recorded_by: { name: 'Bob Smith', email: 'bob@example.com' },
    },
  ],
  calendar_invitees: [
    { name: 'Bob Smith', email: 'bob@example.com' },
    { name: 'Diana Prince', email: 'diana@example.com' },
  ],
  fathom_link: 'https://fathom.video/meeting/456',
};

export const mockMeeting3: FathomMeeting = {
  id: 'meeting-789',
  title: 'Product Design Sprint',
  created_at: '2024-01-12T09:00:00Z',
  recordings: [
    {
      id: 'rec-012',
      duration_seconds: 5400,
      start_time: '2024-01-12T09:00:00Z',
      recorded_by: { name: 'Alice Johnson', email: 'alice@example.com' },
    },
  ],
  calendar_invitees: [
    { name: 'Alice Johnson', email: 'alice@example.com' },
    { name: 'Eve Parker', email: 'eve@example.com' },
  ],
  fathom_link: 'https://fathom.video/meeting/789',
};

export const mockMeetingsListResponse: FathomListMeetingsResponse = {
  items: [mockMeeting, mockMeeting2, mockMeeting3],
  limit: 20,
  next_cursor: 'cursor-abc',
};

export const mockTranscriptResponse: FathomTranscriptResponse = {
  transcript: [
    {
      speaker: { display_name: 'Alice Johnson', matched_calendar_invitee_email: 'alice@example.com' },
      text: 'Good morning everyone, let\'s get started with our weekly sync.',
      timestamp: '00:00:15',
    },
    {
      speaker: { display_name: 'Bob Smith', matched_calendar_invitee_email: 'bob@example.com' },
      text: 'Thanks Alice. I have updates on the client proposal.',
      timestamp: '00:00:23',
    },
    {
      speaker: { display_name: 'Alice Johnson', matched_calendar_invitee_email: 'alice@example.com' },
      text: 'Great, go ahead Bob.',
      timestamp: '00:00:30',
    },
    {
      speaker: { display_name: 'Bob Smith', matched_calendar_invitee_email: 'bob@example.com' },
      text: 'The client loved the demo. They want to move forward with the enterprise plan.',
      timestamp: '00:00:35',
    },
    {
      speaker: { display_name: 'Charlie Brown', matched_calendar_invitee_email: 'charlie@example.com' },
      text: 'That\'s great news! I can start on the implementation right away.',
      timestamp: '00:01:05',
    },
    {
      speaker: { display_name: 'Alice Johnson', matched_calendar_invitee_email: 'alice@example.com' },
      text: 'Perfect. Let\'s schedule a follow-up for next week.',
      timestamp: '00:01:20',
    },
  ],
};

export const mockSummaryResponse: FathomSummaryResponse = {
  summary: {
    template_name: 'Standard Meeting Summary',
    markdown_formatted: `# Weekly Team Sync Summary

## Key Points
- Client approved the enterprise plan after demo
- Implementation timeline is 4 weeks
- Budget increase approved for Q2

## Topics
- Client Proposal Update
- Implementation Planning
- Resource Allocation

## Decisions
- Move forward with enterprise plan
- Allocate additional developer resources
- Schedule weekly client check-ins
`,
  },
};

export const mockTeamMembersResponse: FathomListTeamMembersResponse = {
  items: [
    { name: 'Alice Johnson', email: 'alice@example.com', created_at: '2023-06-01T00:00:00Z' },
    { name: 'Bob Smith', email: 'bob@example.com', created_at: '2023-07-15T00:00:00Z' },
  ],
};
