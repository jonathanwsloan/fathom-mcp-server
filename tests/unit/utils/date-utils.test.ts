import { describe, it, expect } from 'vitest';
import { formatDuration, formatTimestamp, toISOString } from '../../../src/utils/date-utils.js';

describe('formatDuration', () => {
  it('formats seconds only', () => {
    expect(formatDuration(30)).toBe('30 seconds');
  });

  it('formats singular second', () => {
    expect(formatDuration(1)).toBe('1 second');
  });

  it('formats minutes only', () => {
    expect(formatDuration(300)).toBe('5 minutes');
  });

  it('formats singular minute', () => {
    expect(formatDuration(60)).toBe('1 minute');
  });

  it('formats hours and minutes', () => {
    expect(formatDuration(5400)).toBe('1 hour 30 minutes');
  });

  it('formats hours only', () => {
    expect(formatDuration(7200)).toBe('2 hours');
  });

  it('formats 45 minutes', () => {
    expect(formatDuration(2700)).toBe('45 minutes');
  });
});

describe('formatTimestamp', () => {
  it('passes through HH:MM:SS', () => {
    expect(formatTimestamp('01:23:45')).toBe('01:23:45');
  });

  it('pads single digits', () => {
    expect(formatTimestamp('1:2:3')).toBe('01:02:03');
  });

  it('handles MM:SS format', () => {
    expect(formatTimestamp('05:30')).toBe('00:05:30');
  });

  it('returns raw string for unknown format', () => {
    expect(formatTimestamp('invalid')).toBe('invalid');
  });
});

describe('toISOString', () => {
  it('converts Date to ISO string', () => {
    const date = new Date('2024-01-15T10:00:00Z');
    expect(toISOString(date)).toBe('2024-01-15T10:00:00.000Z');
  });
});
