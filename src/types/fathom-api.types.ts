export interface FathomMeeting {
  id: string;
  title: string;
  created_at: string;
  recordings: FathomRecording[];
  calendar_invitees: FathomParticipant[];
  fathom_link: string;
  transcript?: FathomTranscriptSegment[];
  summary?: FathomSummaryData;
  action_items?: FathomActionItem[];
}

export interface FathomRecording {
  id: string;
  duration_seconds: number;
  start_time: string;
  recorded_by: FathomUser;
}

export interface FathomUser {
  name: string;
  email: string;
}

export interface FathomParticipant {
  name: string;
  email?: string;
}

export interface FathomTranscriptSegment {
  speaker: {
    display_name: string;
    matched_calendar_invitee_email?: string;
  };
  text: string;
  timestamp: string; // "HH:MM:SS"
}

export interface FathomSummaryData {
  template_name: string;
  markdown_formatted: string;
}

export interface FathomActionItem {
  id: string;
  text: string;
  assignee?: string;
  due_date?: string;
  completed: boolean;
}

export interface FathomListMeetingsResponse {
  items: FathomMeeting[];
  limit: number;
  next_cursor: string | null;
}

export interface FathomTranscriptResponse {
  transcript: FathomTranscriptSegment[];
}

export interface FathomSummaryResponse {
  summary: FathomSummaryData;
}

export interface FathomTeamMember {
  name: string;
  email: string;
  created_at: string;
}

export interface FathomListTeamMembersResponse {
  items: FathomTeamMember[];
}
