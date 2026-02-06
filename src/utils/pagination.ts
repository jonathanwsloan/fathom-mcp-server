export interface PaginationParams {
  cursor?: string;
  limit?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  hasMore: boolean;
  nextCursor: string | null;
}

export function buildPaginationQuery(params: PaginationParams): Record<string, string> {
  const query: Record<string, string> = {};

  if (params.cursor) {
    query.cursor = params.cursor;
  }
  if (params.limit !== undefined) {
    query.limit = String(params.limit);
  }

  return query;
}

export function clampLimit(limit: number | undefined, defaultLimit: number, maxLimit: number): number {
  if (limit === undefined) return defaultLimit;
  return Math.min(Math.max(1, limit), maxLimit);
}
