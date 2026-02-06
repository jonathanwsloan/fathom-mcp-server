# Fathom MCP Server

An MCP (Model Context Protocol) server that integrates with Fathom's meeting intelligence platform. Enables AI assistants to access meeting recordings, transcripts, summaries, and action items through standardized MCP tools.

## Quick Start

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your Fathom API key

# Build
npm run build

# Start
npm start
```

## Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `FATHOM_API_KEY` | Yes* | Fathom API key for authentication |
| `FATHOM_OAUTH_CLIENT_ID` | Yes* | OAuth client ID (alternative to API key) |
| `FATHOM_OAUTH_CLIENT_SECRET` | Yes* | OAuth client secret |
| `FATHOM_OAUTH_REDIRECT_URI` | No | OAuth redirect URI (default: `http://localhost:3000/callback`) |
| `LOG_LEVEL` | No | Logging level: `debug`, `info`, `warn`, `error` (default: `info`) |
| `NODE_ENV` | No | Environment: `development`, `production` (default: `development`) |
| `TRANSPORT` | No | Transport mode: `stdio`, `http` (default: `stdio`) |
| `PORT` | No | HTTP server port (default: `3000`, only used when `TRANSPORT=http`) |

*At least one authentication method must be configured (API key or OAuth credentials).

### Claude Desktop / MCP Client

Add to your Claude Desktop configuration (`claude_desktop_config.json`):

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

## Available Tools

| Tool | Description |
|------|-------------|
| `fathom_list_meetings` | List meetings with filters for date range, recorder, and participants |
| `fathom_get_meeting` | Get detailed meeting info including transcript, summary, and action items |
| `fathom_get_transcript` | Get full transcript in raw, formatted, or markdown format |
| `fathom_get_summary` | Get AI-generated summary with key points, topics, and decisions |
| `fathom_search_meetings` | Search meetings by keywords across titles and participants |
| `fathom_get_action_items` | Get action items filtered by meeting, assignee, or completion status |

## Development

```bash
# Dev mode with auto-reload
npm run dev

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Type check
npm run typecheck

# Lint
npm run lint
```

## Transport Modes

The server supports two transport modes:

### 1. stdio (Default - for local MCP clients)

For use with local MCP clients like Claude Desktop. The server communicates over standard input/output.

```bash
# Set in .env
TRANSPORT=stdio

# Or run directly
npm start
```

### 2. HTTP/SSE (for remote deployment)

For deployment to cloud platforms like Railway, Render, or Heroku. The server runs an HTTP server with Server-Sent Events for bidirectional communication.

```bash
# Set in .env
TRANSPORT=http
PORT=3000

# Start server
npm start
```

The HTTP transport exposes these endpoints:

- `GET /health` - Health check endpoint
- `POST /mcp` - MCP JSON-RPC endpoint
- `GET /mcp` - SSE stream (requires `mcp-session-id` header)
- `DELETE /mcp` - Session termination

## Deployment

### Railway / Render / Cloud Platforms

The server is ready for deployment with HTTP transport:

1. Set environment variables:
   ```
   TRANSPORT=http
   PORT=3000
   FATHOM_API_KEY=your-api-key
   ```

2. The server will automatically start in HTTP mode on the specified port

3. Health checks are available at `/health`

### Docker

```bash
# Build and run with HTTP transport
cd docker
docker compose up --build

# Or build directly
docker build -f docker/Dockerfile -t fathom-mcp-server .
docker run -p 3000:3000 --env-file .env fathom-mcp-server
```

The Docker container is configured to use HTTP transport by default and exposes port 3000.

## Architecture

```
                                                    Fathom API
                                                    api.fathom.ai/external/v1
                                                           ^
                                                           | HTTPS
                                                           |
MCP Client <--stdio/HTTP--> Fathom MCP Server -------------+
                             |-- Tool Registry
                             |-- Auth Manager
                             |-- Rate Limiter (60/min)
                             |-- Data Transformers
```

The server supports two transport modes:
- **stdio**: For local MCP clients (Claude Desktop). Logging goes to stderr to keep stdout for MCP protocol.
- **HTTP/SSE**: For remote deployment. Exposes REST endpoints with Server-Sent Events for real-time communication.

## Project Structure

```
src/
  index.ts              # Entry point - transport selection
  server.ts             # MCP server setup
  http-server.ts        # HTTP/SSE transport server
  auth/                 # Authentication (API key + OAuth)
  api/                  # Fathom API client with rate limiting
    endpoints/          # Per-resource API endpoints
  tools/                # MCP tool definitions
    schemas/            # Zod input validation schemas
    handlers/           # Tool handler implementations
  transformers/         # Fathom API -> MCP response transformers
  types/                # TypeScript type definitions
  utils/                # Logger, error handling, pagination
  config/               # Environment and constants
```

## License

ISC
