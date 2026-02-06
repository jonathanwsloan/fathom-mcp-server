# Fathom MCP Server - Technical Specification

> **Version:** 1.0.0
> **Date:** February 5, 2026
> **Status:** Implementation Ready

## 1. Overview

This document specifies the implementation of an MCP (Model Context Protocol) server that integrates with Fathom's meeting intelligence platform. The server enables AI assistants to access meeting recordings, transcripts, summaries, and action items through standardized MCP tools.

### 1.1 Purpose

Enable seamless access to Fathom meeting data within MCP-compatible clients (e.g., Poke) through a robust integration server that maintains data consistency, security, and performance.

### 1.2 Key Features

- **6 MCP Tools** for comprehensive meeting data access
- **Dual authentication** support (API key + OAuth 2.0)
- **Rate limiting** (60 req/min compliance with Fathom API)
- **TypeScript/Node.js** with full type safety
- **Docker containerization** for deployment

---

## 2. Architecture

### 2.1 System Components

```
┌─────────────────────────────────────────────────────────────────┐
│                        MCP Client (Poke)                        │
└─────────────────────────────────────────────────────────────────┘
                                │
                                │ MCP Protocol (stdio/HTTP)
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Fathom MCP Server                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │ MCP Server  │  │    Tool     │  │    Data Transformer     │ │
│  │   (SDK)     │◄─┤  Registry   │◄─┤    Layer                │ │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘ │
│         │                                      │                │
│         ▼                                      ▼                │
│  ┌─────────────┐                    ┌─────────────────────────┐ │
│  │    Auth     │                    │    Fathom API Client    │ │
│  │  Manager    │───────────────────►│    (Rate Limited)       │ │
│  └─────────────┘                    └─────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                                │
                                │ HTTPS
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Fathom REST API                              │
│                 api.fathom.ai/external/v1                       │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Data Flow

1. **Request Initiation**: MCP client sends tool invocation request
2. **Validation**: Zod schema validates input parameters
3. **Authentication**: Auth Manager provides appropriate headers
4. **API Call**: Fathom Client makes rate-limited API request
5. **Transformation**: Response transformed to MCP-compatible format
6. **Response**: Structured JSON returned to MCP client

---

## 3. Project Structure

```
fathom-mcp-server/
├── src/
│   ├── index.ts                    # Entry point
│   ├── server.ts                   # MCP server setup
│   │
│   ├── auth/
│   │   ├── index.ts
│   │   ├── auth-manager.ts         # Authentication orchestration
│   │   ├── api-key-provider.ts     # API key auth
│   │   ├── oauth-provider.ts       # OAuth 2.0 auth
│   │   └── token-store.ts          # Token persistence
│   │
│   ├── api/
│   │   ├── index.ts
│   │   ├── fathom-client.ts        # Main API client
│   │   ├── rate-limiter.ts         # Rate limiting
│   │   ├── request-builder.ts      # HTTP helpers
│   │   └── endpoints/
│   │       ├── meetings.ts
│   │       ├── recordings.ts
│   │       ├── teams.ts
│   │       └── webhooks.ts
│   │
│   ├── tools/
│   │   ├── index.ts
│   │   ├── tool-registry.ts        # Tool registration
│   │   ├── schemas/                # Zod input schemas
│   │   │   ├── meeting.schemas.ts
│   │   │   ├── transcript.schemas.ts
│   │   │   ├── summary.schemas.ts
│   │   │   └── common.schemas.ts
│   │   └── handlers/               # Tool implementations
│   │       ├── list-meetings.ts
│   │       ├── get-meeting.ts
│   │       ├── get-transcript.ts
│   │       ├── get-summary.ts
│   │       ├── search-meetings.ts
│   │       └── get-action-items.ts
│   │
│   ├── transformers/               # Data transformation
│   │   ├── meeting.transformer.ts
│   │   ├── transcript.transformer.ts
│   │   ├── summary.transformer.ts
│   │   └── action-items.transformer.ts
│   │
│   ├── types/                      # TypeScript interfaces
│   │   ├── fathom-api.types.ts
│   │   ├── mcp-responses.types.ts
│   │   ├── auth.types.ts
│   │   └── config.types.ts
│   │
│   ├── utils/
│   │   ├── logger.ts
│   │   ├── error-handler.ts
│   │   ├── pagination.ts
│   │   └── date-utils.ts
│   │
│   └── config/
│       ├── env.ts
│       └── constants.ts
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── mocks/
│
├── docker/
│   ├── Dockerfile
│   └── docker-compose.yml
│
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
├── README.md
├── SPECIFICATION.md
└── CLAUDE.md
```

---

## 4. MCP Tools Specification

### 4.1 fathom_list_meetings

List meetings with configurable filters and pagination.

**Input Schema:**
```typescript
{
  created_after?: string;      // ISO 8601 datetime
  created_before?: string;     // ISO 8601 datetime
  recorded_by?: string[];      // Email addresses
  participant_emails?: string[]; // Filter by participants
  team_ids?: string[];         // Filter by team
  include_transcript?: boolean; // Default: false (API key only)
  include_summary?: boolean;   // Default: false (API key only)
  cursor?: string;             // Pagination cursor
  limit?: number;              // 1-100, default 20
}
```

**Output:**
```json
{
  "meetings": [
    {
      "id": "meeting-123",
      "title": "Weekly Team Sync",
      "date": "2024-01-15T10:00:00Z",
      "duration": "45 minutes",
      "participants": ["Alice", "Bob", "Charlie"],
      "recorder": "alice@example.com",
      "fathomLink": "https://fathom.video/meeting/123",
      "hasSummary": true,
      "hasTranscript": true,
      "actionItemCount": 3
    }
  ],
  "pagination": {
    "hasMore": true,
    "nextCursor": "cursor-abc"
  }
}
```

### 4.2 fathom_get_meeting

Get detailed information for a specific meeting.

**Input Schema:**
```typescript
{
  meeting_id: string;           // Required
  include_transcript?: boolean; // Default: true
  include_summary?: boolean;    // Default: true
  include_action_items?: boolean; // Default: true
}
```

**Output:**
```json
{
  "id": "meeting-123",
  "title": "Weekly Team Sync",
  "date": "2024-01-15T10:00:00Z",
  "duration": "45 minutes",
  "durationSeconds": 2700,
  "participants": [
    {"name": "Alice", "email": "alice@example.com", "isExternal": false}
  ],
  "recorder": {"name": "Alice", "email": "alice@example.com"},
  "fathomLink": "https://fathom.video/meeting/123",
  "transcript": { /* if requested */ },
  "summary": { /* if requested */ },
  "actionItems": [ /* if requested */ ]
}
```

### 4.3 fathom_get_transcript

Get the full transcript for a meeting.

**Input Schema:**
```typescript
{
  recording_id: string;                    // Required
  format?: 'raw' | 'formatted' | 'markdown'; // Default: 'formatted'
}
```

**Output (formatted):**
```json
{
  "meetingId": "meeting-123",
  "meetingTitle": "Weekly Team Sync",
  "totalDuration": "45:00",
  "segments": [
    {
      "speaker": "Alice",
      "timestamp": "00:00:15",
      "text": "Good morning everyone, let's get started."
    },
    {
      "speaker": "Bob",
      "timestamp": "00:00:23",
      "text": "Thanks Alice. I have updates on the project."
    }
  ]
}
```

### 4.4 fathom_get_summary

Get AI-generated meeting summary.

**Input Schema:**
```typescript
{
  recording_id: string; // Required
}
```

**Output:**
```json
{
  "meetingId": "meeting-123",
  "meetingTitle": "Weekly Team Sync",
  "summary": "The team discussed Q1 progress and identified key blockers...",
  "keyPoints": [
    "Project Alpha is on track for March delivery",
    "Need additional resources for backend work",
    "Client demo scheduled for next Friday"
  ],
  "topics": ["Project Updates", "Resource Planning", "Client Relations"],
  "decisions": [
    "Approved budget increase for Q2",
    "Postponed feature X to next sprint"
  ]
}
```

### 4.5 fathom_search_meetings

Search across meetings by keywords.

**Input Schema:**
```typescript
{
  query: string;               // Required, min 1 char
  created_after?: string;      // ISO 8601
  created_before?: string;     // ISO 8601
  limit?: number;              // 1-50, default 10
}
```

**Output:**
```json
{
  "query": "budget discussion",
  "results": [
    {
      "id": "meeting-123",
      "title": "Q1 Budget Review",
      "date": "2024-01-10T14:00:00Z",
      "relevanceScore": 0.95,
      "matchContext": "...discussed the budget allocation for..."
    }
  ],
  "totalMatches": 5
}
```

### 4.6 fathom_get_action_items

Extract action items from meetings.

**Input Schema:**
```typescript
{
  recording_id?: string;       // Specific meeting, or omit for recent
  include_completed?: boolean; // Default: false
  assignee_email?: string;     // Filter by assignee
}
```

**Output:**
```json
{
  "actionItems": [
    {
      "id": "action-1",
      "meetingId": "meeting-123",
      "meetingTitle": "Weekly Team Sync",
      "task": "Send updated proposal to client",
      "assignee": "bob@example.com",
      "dueDate": "2024-01-20",
      "completed": false
    }
  ],
  "total": 3
}
```

---

## 5. Fathom API Integration

### 5.1 Base Configuration

```typescript
const FATHOM_API_BASE = 'https://api.fathom.ai/external/v1';
const RATE_LIMIT = 60; // requests per minute
```

### 5.2 Endpoints Used

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/meetings` | GET | List meetings with filters |
| `/recordings/{id}/transcript` | GET | Get transcript |
| `/recordings/{id}/summary` | GET | Get AI summary |
| `/team_members` | GET | List team members |
| `/teams` | GET | List teams |
| `/webhooks` | POST | Create webhook (Phase 3) |

### 5.3 Authentication

**API Key (Simple):**
```
Header: X-Api-Key: {api_key}
```

**OAuth 2.0 (Multi-user):**
```
Header: Authorization: Bearer {access_token}
```

**Important OAuth Limitation:** OAuth apps cannot use `include_transcript` or `include_summary` parameters in the list meetings endpoint. Must call separate endpoints.

### 5.4 Rate Limiting Strategy

```typescript
class RateLimiter {
  private requests: number[] = [];
  private readonly maxRequests = 60;
  private readonly windowMs = 60000;

  async throttle(): Promise<void> {
    const now = Date.now();
    this.requests = this.requests.filter(t => now - t < this.windowMs);

    if (this.requests.length >= this.maxRequests) {
      const waitTime = this.windowMs - (now - Math.min(...this.requests));
      await delay(waitTime);
      return this.throttle();
    }

    this.requests.push(now);
  }
}
```

---

## 6. Type Definitions

### 6.1 Fathom API Types

```typescript
// Core Meeting Type
interface FathomMeeting {
  id: string;
  recording_id: string;
  title: string;
  created_at: string;
  duration_seconds: number;
  recorded_by: FathomUser;
  participants: FathomParticipant[];
  fathom_link: string;
  transcript?: FathomTranscript;
  summary?: FathomSummary;
  action_items?: FathomActionItem[];
}

interface FathomUser {
  id: string;
  email: string;
  name: string;
}

interface FathomParticipant {
  name: string;
  email?: string;
  is_external: boolean;
}

interface FathomTranscriptSegment {
  speaker: string;
  text: string;
  start_time: number;
  end_time: number;
}

interface FathomSummary {
  text: string;
  topics?: string[];
  key_points?: string[];
}

interface FathomActionItem {
  id: string;
  text: string;
  assignee?: string;
  due_date?: string;
  completed: boolean;
}

// Pagination
interface FathomPaginatedResponse<T> {
  data: T[];
  next_cursor?: string;
  has_more: boolean;
}
```

### 6.2 MCP Response Types

```typescript
interface McpToolResponse {
  content: McpContent[];
  isError?: boolean;
}

interface McpContent {
  type: 'text' | 'image' | 'resource';
  text?: string;
}
```

---

## 7. Error Handling

### 7.1 Error Classes

```typescript
class FathomMcpError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode?: number,
    public readonly context?: Record<string, unknown>
  ) {
    super(message);
  }
}

class AuthenticationError extends FathomMcpError { /* 401 */ }
class RateLimitError extends FathomMcpError { /* 429 */ }
class ValidationError extends FathomMcpError { /* 400 */ }
class NotFoundError extends FathomMcpError { /* 404 */ }
class ApiError extends FathomMcpError { /* 5xx */ }
```

### 7.2 Error Response Format

```json
{
  "error": true,
  "code": "RATE_LIMIT",
  "message": "Rate limit exceeded. Retry after 15 seconds",
  "details": {
    "retryAfter": 15
  }
}
```

---

## 8. Configuration

### 8.1 Environment Variables

```bash
# Authentication (choose one)
FATHOM_API_KEY=your_api_key

# OAuth (for multi-user)
FATHOM_OAUTH_CLIENT_ID=
FATHOM_OAUTH_CLIENT_SECRET=
FATHOM_OAUTH_REDIRECT_URI=

# Server
LOG_LEVEL=info          # debug | info | warn | error
NODE_ENV=development    # development | production
```

### 8.2 Constants

```typescript
const CONSTANTS = {
  API_BASE_URL: 'https://api.fathom.ai/external/v1',
  RATE_LIMIT_MAX: 60,
  RATE_LIMIT_WINDOW_MS: 60000,
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  REQUEST_TIMEOUT_MS: 30000,
};
```

---

## 9. Dependencies

```json
{
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.26.0",
    "zod": "^3.25.0",
    "dotenv": "^16.4.0"
  },
  "devDependencies": {
    "@types/node": "^20.10.0",
    "typescript": "^5.4.0",
    "tsx": "^4.7.0",
    "vitest": "^1.2.0",
    "eslint": "^8.56.0",
    "@typescript-eslint/eslint-plugin": "^7.0.0",
    "@typescript-eslint/parser": "^7.0.0",
    "msw": "^2.0.0"
  }
}
```

---

## 10. Testing Strategy

### 10.1 Unit Tests
- Auth providers
- API client methods
- Data transformers
- Tool handlers
- Rate limiter

### 10.2 Integration Tests
- End-to-end MCP server tests
- API integration with mocked responses (MSW)
- Tool invocation flows

### 10.3 Coverage Target
- 80%+ code coverage on core modules

---

## 11. Deployment

### 11.1 Docker

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
USER node
CMD ["node", "dist/index.js"]
```

### 11.2 Claude Desktop Configuration

```json
{
  "mcpServers": {
    "fathom": {
      "command": "node",
      "args": ["/path/to/fathom-mcp-server/dist/index.js"],
      "env": {
        "FATHOM_API_KEY": "your-api-key"
      }
    }
  }
}
```

---

## 12. Implementation Phases

### Phase 1: Foundation
- Project scaffolding and configuration
- Authentication (API key)
- Basic MCP server with stdio transport
- `fathom_list_meetings` and `fathom_get_meeting` tools

### Phase 2: Advanced Features
- `fathom_get_transcript` and `fathom_get_summary` tools
- `fathom_search_meetings` tool
- `fathom_get_action_items` tool
- OAuth 2.0 support
- Unit tests

### Phase 3: Production Readiness
- Caching layer
- Enhanced logging
- Docker containerization
- Integration tests
- Documentation

---

## 13. Success Criteria

- All 6 MCP tools functional
- <500ms p95 response time
- 99%+ successful data retrieval rate
- 80%+ test coverage
- Zero authentication failures from token management
- Rate limiting compliance (no 429 errors from Fathom)
