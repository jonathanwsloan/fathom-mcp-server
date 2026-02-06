import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { loadConfig } from './config/env.js';
import { AuthManager } from './auth/index.js';
import { FathomClient } from './api/index.js';
import { createFathomMcpServer } from './server.js';
import { startHttpServer } from './http-server.js';
import { logger } from './utils/logger.js';

async function main(): Promise<void> {
  try {
    const config = loadConfig();
    logger.setLevel(config.logLevel);
    logger.info('Starting Fathom MCP Server', { transport: config.transport, nodeEnv: config.nodeEnv });

    if (config.transport === 'http') {
      startHttpServer(config.port);
    } else {
      if (!config.auth) {
        throw new Error('Authentication config required for stdio transport');
      }
      const authManager = new AuthManager(config.auth);
      const client = new FathomClient(authManager);
      const server = createFathomMcpServer(client);
      const transport = new StdioServerTransport();
      await server.connect(transport);
      logger.info('Fathom MCP Server connected via stdio');

      const shutdown = async () => {
        logger.info('Shutting down Fathom MCP Server');
        await server.close();
        process.exit(0);
      };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    }
  } catch (error) {
    logger.error('Failed to start server', {
      error: error instanceof Error ? error.message : String(error),
    });
    process.exit(1);
  }
}

main();
