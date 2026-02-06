import type { FathomClient } from '../../api/fathom-client.js';
import { transformTranscript, type TranscriptFormat } from '../../transformers/transcript.transformer.js';
import { formatErrorForMcp } from '../../utils/error-handler.js';

interface GetTranscriptArgs {
  recording_id: string;
  format?: TranscriptFormat;
}

export async function handleGetTranscript(client: FathomClient, args: GetTranscriptArgs) {
  try {
    const response = await client.recordings.getTranscript(args.recording_id);
    const format = args.format || 'formatted';

    const result = transformTranscript(
      response.transcript,
      '',
      '',
      '',
      format
    );

    const text = typeof result === 'string' ? result : JSON.stringify(result, null, 2);

    return {
      content: [{ type: 'text' as const, text }],
    };
  } catch (error) {
    return formatErrorForMcp(error);
  }
}
