import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CONSTANTS } from './config/constants.js';
import type { FathomClient } from './api/fathom-client.js';
import { registerTools } from './tools/index.js';

export function createFathomMcpServer(client: FathomClient): McpServer {
  const server = new McpServer(
    {
      name: CONSTANTS.SERVER_NAME,
      version: CONSTANTS.SERVER_VERSION,
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  registerTools(server, client);

  return server;
}
