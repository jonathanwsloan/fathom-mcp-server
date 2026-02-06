import type { FathomClient } from '../fathom-client.js';
import type { FathomListTeamMembersResponse } from '../../types/fathom-api.types.js';

export class TeamsEndpoint {
  constructor(private client: FathomClient) {}

  async listMembers(): Promise<FathomListTeamMembersResponse> {
    return this.client.request<FathomListTeamMembersResponse>('GET', '/team_members');
  }
}
