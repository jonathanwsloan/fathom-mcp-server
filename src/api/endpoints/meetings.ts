import type { FathomClient } from '../fathom-client.js';
import type { FathomListMeetingsResponse, FathomMeeting } from '../../types/fathom-api.types.js';
import { NotFoundError } from '../../utils/error-handler.js';
import { clampLimit } from '../../utils/pagination.js';
import { CONSTANTS } from '../../config/constants.js';

export interface ListMeetingsParams {
  created_after?: string;
  created_before?: string;
  recorded_by?: string[];
  calendar_invitees?: string[];
  teams?: string[];
  cursor?: string;
  limit?: number;
  include_transcript?: boolean;
  include_summary?: boolean;
  include_action_items?: boolean;
}

export class MeetingsEndpoint {
  constructor(private client: FathomClient) {}

  async list(params: ListMeetingsParams = {}): Promise<FathomListMeetingsResponse> {
    const limit = clampLimit(params.limit, CONSTANTS.DEFAULT_PAGE_SIZE, CONSTANTS.MAX_PAGE_SIZE);

    const queryParams: Record<string, string | string[] | undefined> = {
      limit: String(limit),
      cursor: params.cursor,
      created_after: params.created_after,
      created_before: params.created_before,
      recorded_by: params.recorded_by,
      calendar_invitees: params.calendar_invitees,
      teams: params.teams,
      include_transcript: params.include_transcript ? 'true' : undefined,
      include_summary: params.include_summary ? 'true' : undefined,
      include_action_items: params.include_action_items ? 'true' : undefined,
    };

    return this.client.request<FathomListMeetingsResponse>('GET', '/meetings', { queryParams });
  }

  async get(meetingId: string): Promise<FathomMeeting> {
    const response = await this.client.request<FathomListMeetingsResponse>('GET', '/meetings', {
      queryParams: { limit: '1' },
    });

    const meeting = response.items.find(m => String(m.recording_id) === meetingId);
    if (!meeting) {
      throw new NotFoundError('Meeting', meetingId);
    }

    return meeting;
  }
}
