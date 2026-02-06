import { describe, it, expect } from 'vitest';
import {
  FathomMcpError,
  AuthenticationError,
  RateLimitError,
  ValidationError,
  NotFoundError,
  ApiError,
  formatErrorForMcp,
} from '../../../src/utils/error-handler.js';

describe('Error Classes', () => {
  it('FathomMcpError has correct properties', () => {
    const error = new FathomMcpError('test error', 'TEST_CODE', 500, { key: 'value' });
    expect(error.message).toBe('test error');
    expect(error.code).toBe('TEST_CODE');
    expect(error.statusCode).toBe(500);
    expect(error.context).toEqual({ key: 'value' });
    expect(error.name).toBe('FathomMcpError');
  });

  it('AuthenticationError defaults to 401', () => {
    const error = new AuthenticationError();
    expect(error.statusCode).toBe(401);
    expect(error.code).toBe('AUTHENTICATION_ERROR');
    expect(error.message).toBe('Authentication failed');
  });

  it('AuthenticationError accepts custom message', () => {
    const error = new AuthenticationError('Token expired');
    expect(error.message).toBe('Token expired');
  });

  it('RateLimitError includes retryAfter', () => {
    const error = new RateLimitError(15);
    expect(error.statusCode).toBe(429);
    expect(error.code).toBe('RATE_LIMIT');
    expect(error.retryAfter).toBe(15);
    expect(error.message).toContain('15 seconds');
  });

  it('ValidationError has status 400', () => {
    const error = new ValidationError('Invalid input');
    expect(error.statusCode).toBe(400);
    expect(error.code).toBe('VALIDATION_ERROR');
  });

  it('NotFoundError includes resource info', () => {
    const error = new NotFoundError('Meeting', 'abc-123');
    expect(error.statusCode).toBe(404);
    expect(error.code).toBe('NOT_FOUND');
    expect(error.message).toContain('Meeting');
    expect(error.message).toContain('abc-123');
  });

  it('ApiError has custom status code', () => {
    const error = new ApiError('Server error', 503);
    expect(error.statusCode).toBe(503);
    expect(error.code).toBe('API_ERROR');
  });
});

describe('formatErrorForMcp', () => {
  it('formats FathomMcpError correctly', () => {
    const error = new AuthenticationError('Invalid credentials');
    const result = formatErrorForMcp(error);

    expect(result.isError).toBe(true);
    expect(result.content).toHaveLength(1);
    expect(result.content[0].type).toBe('text');

    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.error).toBe(true);
    expect(parsed.code).toBe('AUTHENTICATION_ERROR');
    expect(parsed.message).toBe('Invalid credentials');
  });

  it('formats generic Error correctly', () => {
    const error = new Error('something went wrong');
    const result = formatErrorForMcp(error);

    expect(result.isError).toBe(true);
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.code).toBe('INTERNAL_ERROR');
    expect(parsed.message).toBe('something went wrong');
  });

  it('formats unknown error type', () => {
    const result = formatErrorForMcp('string error');

    expect(result.isError).toBe(true);
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.code).toBe('INTERNAL_ERROR');
  });

  it('includes context in error details', () => {
    const error = new RateLimitError(30, { endpoint: '/meetings' });
    const result = formatErrorForMcp(error);

    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.details).toBeDefined();
    expect(parsed.details.retryAfter).toBe(30);
  });
});
