import type { FathomClient } from '../../api/fathom-client.js';
import { transformSummary } from '../../transformers/summary.transformer.js';
import { formatErrorForMcp } from '../../utils/error-handler.js';

interface GetSummaryArgs {
  recording_id: string;
}

export async function handleGetSummary(client: FathomClient, args: GetSummaryArgs) {
  try {
    const response = await client.recordings.getSummary(args.recording_id);

    const result = transformSummary(response.summary, '', '');

    return {
      content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }],
    };
  } catch (error) {
    return formatErrorForMcp(error);
  }
}
