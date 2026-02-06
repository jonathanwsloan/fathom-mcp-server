import { z } from 'zod';

export const GetTranscriptInputSchema = {
  recording_id: z.string().describe('The recording ID to get the transcript for'),
  format: z.enum(['raw', 'formatted', 'markdown']).optional().describe('Output format (default: formatted)'),
};
