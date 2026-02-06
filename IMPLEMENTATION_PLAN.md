# Fathom MCP Server - Implementation Plan

## Overview

Build an MCP server that integrates with Fathom's meeting intelligence API, enabling AI assistants to access meeting recordings, transcripts, summaries, and action items.

**Repo:** `/Users/jonathansloan/Desktop/AIHost/sage/fathom-mcp-server` (empty)
**Spec:** `SPECIFICATION.md` written to repo

---

## Architecture

```
MCP Client (Poke) ──► Fathom MCP Server ──► Fathom API
                     ├── Tool Registry        api.fathom.ai/external/v1
                     ├── Auth Manager
                     ├── Rate Limiter (60/min)
                     └── Data Transformers
```

**6 MCP Tools:** list_meetings, get_meeting, get_transcript, get_summary, search_meetings, get_action_items

---

## Implementation Phases & Tasks

### Phase 1: Foundation

**Parallel Group A (no dependencies):**

| Task | Description | Files |
|------|-------------|-------|
| 1.1 | Project scaffolding (package.json, tsconfig, eslint, .gitignore) | `package.json`, `tsconfig.json`, `.eslintrc.js`, `.gitignore`, `.env.example` |
| 1.2 | Configuration module | `src/config/env.ts`, `src/config/constants.ts` |
| 1.3 | Logger and error utilities | `src/utils/logger.ts`, `src/utils/error-handler.ts` |

**Parallel Group B (depends on A):**

| Task | Description | Files |
|------|-------------|-------|
| 1.4 | Auth manager (API key) | `src/auth/auth-manager.ts`, `src/auth/api-key-provider.ts` |
| 1.6 | MCP server setup | `src/index.ts`, `src/server.ts` |

**Sequential (depends on B):**

| Task | Description | Files |
|------|-------------|-------|
| 1.5 | Fathom API client core | `src/api/fathom-client.ts`, `src/api/rate-limiter.ts`, `src/api/request-builder.ts` |
| 1.7 | Meetings API endpoints | `src/api/endpoints/meetings.ts` |
| 1.8 | Meeting tools (list + get) | `src/tools/handlers/list-meetings.ts`, `src/tools/handlers/get-meeting.ts`, `src/tools/schemas/meeting.schemas.ts`, `src/transformers/meeting.transformer.ts` |

### Phase 2: Advanced Features

**Parallel Group A:**

| Task | Description | Files |
|------|-------------|-------|
| 2.1 | Recordings API | `src/api/endpoints/recordings.ts` |
| 2.4 | Search tool | `src/tools/handlers/search-meetings.ts` |
| 2.6 | Teams API | `src/api/endpoints/teams.ts` |
| 2.7 | OAuth provider | `src/auth/oauth-provider.ts`, `src/auth/token-store.ts` |

**Parallel Group B (depends on 2.1):**

| Task | Description | Files |
|------|-------------|-------|
| 2.2 | Transcript tool | `src/tools/handlers/get-transcript.ts`, `src/transformers/transcript.transformer.ts` |
| 2.3 | Summary tool | `src/tools/handlers/get-summary.ts`, `src/transformers/summary.transformer.ts` |
| 2.5 | Action items tool | `src/tools/handlers/get-action-items.ts`, `src/transformers/action-items.transformer.ts` |

**Independent:**

| Task | Description | Files |
|------|-------------|-------|
| 2.8 | Unit tests | `tests/unit/**/*.test.ts`, `tests/mocks/*.ts` |

### Phase 3: Production Readiness

**All parallel:**

| Task | Description | Files |
|------|-------------|-------|
| 3.1 | Webhook support | `src/api/endpoints/webhooks.ts` |
| 3.2 | Caching layer | `src/cache/cache-manager.ts` |
| 3.3 | Enhanced logging | Updates to `src/utils/logger.ts` |
| 3.4 | Docker | `docker/Dockerfile`, `docker/docker-compose.yml` |
| 3.5 | Integration tests | `tests/integration/*.test.ts` |
| 3.6 | Documentation | `README.md`, `CLAUDE.md` |

---

## Execution Strategy

Opus acts as **architect and engineering manager**:
- Orchestrate task assignment
- Review completed work
- Resolve integration issues
- Maintain code quality

**Sonnet subagents** execute implementation:
- Each task assigned to a dedicated subagent
- Parallel tasks launched in single message with multiple Task tool calls
- Clear file boundaries to avoid merge conflicts

---

## Key Technical Decisions

1. **MCP SDK:** `@modelcontextprotocol/sdk` v1.x with Zod
2. **Transport:** stdio for local dev, HTTP for production
3. **Auth:** API key primary, OAuth for multi-user
4. **Rate limiting:** In-memory sliding window (60 req/min)
5. **No external DB:** Tokens stored via environment or file-based TokenStore

---

## Critical Files

- `src/index.ts` - Entry point
- `src/api/fathom-client.ts` - API client
- `src/tools/tool-registry.ts` - Tool registration
- `src/types/fathom-api.types.ts` - Type definitions
- `src/auth/auth-manager.ts` - Authentication

---

## Testing Strategy

**Mock-first approach** (no Fathom credentials initially):
- MSW (Mock Service Worker) for API mocking
- Realistic mock data fixtures for all endpoints
- Easy credential swap when ready

## Verification

After each phase:
1. `npm run build` - TypeScript compiles
2. `npm run lint` - No ESLint errors
3. `npm test` - Tests pass (with mocks)
4. Manual test with Claude Desktop config

End-to-end test:
```bash
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node dist/index.js
```

---

## Dependencies

```json
{
  "@modelcontextprotocol/sdk": "^1.26.0",
  "zod": "^3.25.0",
  "dotenv": "^16.4.0"
}
```

---

## Next Steps

Upon approval:
1. Launch Phase 1 Group A tasks in parallel (3 subagents)
2. Review outputs, launch Group B
3. Continue through phases
4. Final integration testing and documentation
