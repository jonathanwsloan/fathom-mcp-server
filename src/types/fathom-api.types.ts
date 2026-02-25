export interface FathomMeeting {
  recording_id: number;
  title: string;
  meeting_title: string;
  created_at: string;
  scheduled_start_time?: string;
  scheduled_end_time?: string;
  recording_start_time?: string;
  recording_end_time?: string;
  url?: string;
  share_url?: string;
  recorded_by?: FathomUser & { team?: string };
  calendar_invitees: FathomParticipant[];
  transcript?: FathomTranscriptSegment[] | null;
  default_summary?: FathomSummaryData | null;
  action_items?: FathomActionItem[];
}

export interface FathomUser {
  name: string;
  email: string;
}

export interface FathomParticipant {
  name: string;
  email: string;
  email_domain?: string;
  is_external?: boolean;
  matched_speaker_display_name?: string | null;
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
  description: string;
  user_generated: boolean;
  completed: boolean;
  recording_timestamp?: string;
  recording_playback_url?: string;
  assignee?: {
    name: string;
    email: string;
    team?: string | null;
  };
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
