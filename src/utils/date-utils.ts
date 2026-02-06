export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds} second${seconds !== 1 ? 's' : ''}`;
  }

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  const parts: string[] = [];
  if (hours > 0) {
    parts.push(`${hours} hour${hours !== 1 ? 's' : ''}`);
  }
  if (minutes > 0) {
    parts.push(`${minutes} minute${minutes !== 1 ? 's' : ''}`);
  }

  return parts.join(' ');
}

export function formatTimestamp(timestamp: string): string {
  const parts = timestamp.split(':');
  if (parts.length === 3) {
    return parts.map(p => p.padStart(2, '0')).join(':');
  }
  if (parts.length === 2) {
    return ['00', ...parts.map(p => p.padStart(2, '0'))].join(':');
  }
  return timestamp;
}

export function toISOString(date: Date): string {
  return date.toISOString();
}
