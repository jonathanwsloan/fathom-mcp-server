import type { FathomTranscriptSegment } from '../types/fathom-api.types.js';
import type { McpTranscript, McpTranscriptSegment } from '../types/mcp-responses.types.js';
import { formatTimestamp } from '../utils/date-utils.js';

export type TranscriptFormat = 'raw' | 'formatted' | 'markdown';

function transformSegment(segment: FathomTranscriptSegment): McpTranscriptSegment {
  return {
    speaker: segment.speaker.display_name,
    timestamp: formatTimestamp(segment.timestamp),
    text: segment.text,
  };
}

export function transformTranscript(
  segments: FathomTranscriptSegment[],
  meetingId: string,
  meetingTitle: string,
  totalDuration: string,
  format: TranscriptFormat = 'formatted'
): McpTranscript | string {
  const mcpSegments = segments.map(transformSegment);

  if (format === 'markdown') {
    const lines = [`# Transcript: ${meetingTitle}`, `**Duration:** ${totalDuration}`, ''];
    for (const seg of mcpSegments) {
      lines.push(`**${seg.speaker}** _(${seg.timestamp})_`);
      lines.push(seg.text);
      lines.push('');
    }
    return lines.join('\n');
  }

  if (format === 'raw') {
    return mcpSegments.map(seg => `[${seg.timestamp}] ${seg.speaker}: ${seg.text}`).join('\n');
  }

  return {
    meetingId,
    meetingTitle,
    totalDuration,
    segments: mcpSegments,
  };
}
