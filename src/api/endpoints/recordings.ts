import type { FathomClient } from '../fathom-client.js';
import type { FathomTranscriptResponse, FathomSummaryResponse } from '../../types/fathom-api.types.js';

export class RecordingsEndpoint {
  constructor(private client: FathomClient) {}

  async getTranscript(recordingId: string): Promise<FathomTranscriptResponse> {
    return this.client.request<FathomTranscriptResponse>(
      'GET',
      `/recordings/${encodeURIComponent(recordingId)}/transcript`
    );
  }

  async getSummary(recordingId: string): Promise<FathomSummaryResponse> {
    return this.client.request<FathomSummaryResponse>(
      'GET',
      `/recordings/${encodeURIComponent(recordingId)}/summary`
    );
  }
}
