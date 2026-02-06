export class FathomMcpError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode?: number,
    public readonly context?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'FathomMcpError';
  }
}

export class AuthenticationError extends FathomMcpError {
  constructor(message = 'Authentication failed', context?: Record<string, unknown>) {
    super(message, 'AUTHENTICATION_ERROR', 401, context);
    this.name = 'AuthenticationError';
  }
}

export class RateLimitError extends FathomMcpError {
  public readonly retryAfter: number;

  constructor(retryAfter: number, context?: Record<string, unknown>) {
    super(
      `Rate limit exceeded. Retry after ${retryAfter} seconds`,
      'RATE_LIMIT',
      429,
      { ...context, retryAfter }
    );
    this.name = 'RateLimitError';
    this.retryAfter = retryAfter;
  }
}

export class ValidationError extends FathomMcpError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 'VALIDATION_ERROR', 400, context);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends FathomMcpError {
  constructor(resource: string, id: string, context?: Record<string, unknown>) {
    super(`${resource} not found: ${id}`, 'NOT_FOUND', 404, { resource, id, ...context });
    this.name = 'NotFoundError';
  }
}

export class ApiError extends FathomMcpError {
  constructor(message: string, statusCode: number, context?: Record<string, unknown>) {
    super(message, 'API_ERROR', statusCode, context);
    this.name = 'ApiError';
  }
}

export function formatErrorForMcp(error: unknown): {
  content: Array<{ type: 'text'; text: string }>;
  isError: true;
} {
  if (error instanceof FathomMcpError) {
    const errorResponse = {
      error: true,
      code: error.code,
      message: error.message,
      ...(error.context && { details: error.context }),
    };
    return {
      content: [{ type: 'text', text: JSON.stringify(errorResponse, null, 2) }],
      isError: true,
    };
  }

  const message = error instanceof Error ? error.message : 'An unexpected error occurred';
  return {
    content: [{ type: 'text', text: JSON.stringify({ error: true, code: 'INTERNAL_ERROR', message }, null, 2) }],
    isError: true,
  };
}
