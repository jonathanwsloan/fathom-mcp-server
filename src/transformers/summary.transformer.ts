import type { FathomSummaryData } from '../types/fathom-api.types.js';
import type { McpSummary } from '../types/mcp-responses.types.js';

export function transformSummary(
  summary: FathomSummaryData,
  meetingId: string,
  meetingTitle: string
): McpSummary {
  const markdown = summary.markdown_formatted || '';

  const keyPoints = extractSection(markdown, 'key points') ||
                    extractSection(markdown, 'highlights') ||
                    extractBulletPoints(markdown);

  const topics = extractSection(markdown, 'topics') ||
                 extractSection(markdown, 'agenda');

  const decisions = extractSection(markdown, 'decisions') ||
                    extractSection(markdown, 'outcomes');

  return {
    meetingId,
    meetingTitle,
    summary: markdown,
    keyPoints: keyPoints || [],
    topics: topics || [],
    decisions: decisions || [],
  };
}

function extractSection(markdown: string, sectionName: string): string[] | null {
  const regex = new RegExp(
    `#+\\s*${sectionName}[\\s\\S]*?\\n([\\s\\S]*?)(?=\\n#+\\s|$)`,
    'i'
  );
  const match = markdown.match(regex);
  if (!match) return null;

  return extractBulletPoints(match[1]);
}

function extractBulletPoints(text: string): string[] {
  const lines = text.split('\n');
  const bullets: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || /^\d+\.\s/.test(trimmed)) {
      bullets.push(trimmed.replace(/^[-*]\s+|\d+\.\s+/, ''));
    }
  }

  return bullets;
}
