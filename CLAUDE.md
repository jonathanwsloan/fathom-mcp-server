# Fathom MCP Server - Project Context

## Tech Stack
- Node.js 18+ with TypeScript (ES2022, NodeNext modules)
- MCP SDK: `@modelcontextprotocol/sdk` with `McpServer` high-level API
- Zod for input validation (schemas passed directly to `registerTool`)
- vitest for testing
- Native `fetch()` for HTTP requests (no axios)

## Key Patterns

### Tool Handler Pattern
Each tool follows: schema -> handler -> transformer -> MCP response.
- Schemas in `src/tools/schemas/` define Zod shapes (raw objects, not z.object())
- Handlers in `src/tools/handlers/` call the API client and transform results
- Transformers in `src/transformers/` convert Fathom API types to MCP response types
- All handlers catch errors and return `formatErrorForMcp(error)`

### MCP Response Format
Tools return `{ content: [{ type: "text", text: JSON.stringify(data) }] }`.
Errors return `{ content: [...], isError: true }`.

### Logging
All logging goes to stderr via `src/utils/logger.ts`. stdout is reserved for MCP protocol communication. Never use console.log.

### Authentication
Two providers: `ApiKeyProvider` (X-Api-Key header) and `OAuthProvider` (Bearer token).
`AuthManager` selects the provider based on config. OAuth tokens stored in `.fathom-tokens.json`.

### Rate Limiting
Sliding window rate limiter in `src/api/rate-limiter.ts`. 60 requests per minute.
The `FathomClient` retries on 429 with exponential backoff (max 3 retries).

### ESM Imports
All imports must use `.js` extensions (e.g., `import { foo } from './bar.js'`).

## Adding a New Tool
1. Add Zod schema in `src/tools/schemas/`
2. Create handler in `src/tools/handlers/`
3. Create transformer if needed in `src/transformers/`
4. Register in `src/tools/tool-registry.ts` using `server.registerTool()`
5. Add tests in `tests/unit/tools/`

## Testing
- `npm test` runs vitest
- Mock client via `tests/mocks/setup.ts` createMockClient()
- Mock API responses in `tests/mocks/fathom-responses.ts`
- Integration tests use `InMemoryTransport` to test full MCP protocol flow

## API Reference
- Base URL: `https://api.fathom.ai/external/v1`
- Endpoints: `/meetings`, `/recordings/{id}/transcript`, `/recordings/{id}/summary`, `/team_members`
- Pagination: cursor-based with `next_cursor` field
