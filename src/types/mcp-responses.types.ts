export interface McpMeeting {
  id: string;
  title: string;
  date: string;
  duration: string;
  durationSeconds?: number;
  participants: McpParticipant[];
  recorder: { name: string; email: string };
  fathomLink: string;
  hasSummary: boolean;
  hasTranscript: boolean;
  actionItemCount: number;
  transcript?: McpTranscript;
  summary?: McpSummary;
  actionItems?: McpActionItem[];
}

export interface McpParticipant {
  name: string;
  email?: string;
  isExternal?: boolean;
}

export interface McpTranscript {
  meetingId: string;
  meetingTitle: string;
  totalDuration: string;
  segments: McpTranscriptSegment[];
}

export interface McpTranscriptSegment {
  speaker: string;
  timestamp: string;
  text: string;
}

export interface McpSummary {
  meetingId: string;
  meetingTitle: string;
  summary: string;
  keyPoints: string[];
  topics: string[];
  decisions: string[];
}

export interface McpActionItem {
  id: string;
  meetingId: string;
  meetingTitle: string;
  task: string;
  assignee?: string;
  assigneeName?: string;
  completed: boolean;
  timestamp?: string;
  playbackUrl?: string;
}

export interface McpSearchResult {
  id: string;
  title: string;
  date: string;
  relevanceScore: number;
  matchContext: string;
}

export interface McpListMeetingsResponse {
  meetings: McpMeeting[];
  pagination: {
    hasMore: boolean;
    nextCursor: string | null;
  };
}

export interface McpSearchResponse {
  query: string;
  results: McpSearchResult[];
  totalMatches: number;
}

export interface McpActionItemsResponse {
  actionItems: McpActionItem[];
  total: number;
}
