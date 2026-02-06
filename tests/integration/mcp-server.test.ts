import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createFathomMcpServer } from '../../src/server.js';
import { createMockClient } from '../mocks/setup.js';
import { mockMeetingsListResponse } from '../mocks/fathom-responses.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';

describe('MCP Server Integration', () => {
  let mcpClient: Client;
  let mockFathomClient: ReturnType<typeof createMockClient>;

  beforeEach(async () => {
    mockFathomClient = createMockClient();
    const server = createFathomMcpServer(mockFathomClient);

    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    mcpClient = new Client({ name: 'test-client', version: '1.0.0' });

    await server.connect(serverTransport);
    await mcpClient.connect(clientTransport);
  });

  it('lists all 6 tools', async () => {
    const result = await mcpClient.listTools();

    expect(result.tools).toHaveLength(6);
    const toolNames = result.tools.map(t => t.name);
    expect(toolNames).toContain('fathom_list_meetings');
    expect(toolNames).toContain('fathom_get_meeting');
    expect(toolNames).toContain('fathom_get_transcript');
    expect(toolNames).toContain('fathom_get_summary');
    expect(toolNames).toContain('fathom_search_meetings');
    expect(toolNames).toContain('fathom_get_action_items');
  });

  it('each tool has a description and input schema', async () => {
    const result = await mcpClient.listTools();

    for (const tool of result.tools) {
      expect(tool.description).toBeTruthy();
      expect(tool.inputSchema).toBeDefined();
    }
  });

  it('calls fathom_list_meetings successfully', async () => {
    vi.mocked(mockFathomClient.meetings.list).mockResolvedValue(mockMeetingsListResponse);

    const result = await mcpClient.callTool({
      name: 'fathom_list_meetings',
      arguments: { limit: 10 },
    });

    expect(result.content).toHaveLength(1);
    const content = result.content[0];
    if (content.type === 'text') {
      const parsed = JSON.parse(content.text);
      expect(parsed.meetings).toBeDefined();
      expect(parsed.meetings).toHaveLength(3);
    }
  });

  it('handles tool errors gracefully', async () => {
    vi.mocked(mockFathomClient.meetings.list).mockRejectedValue(new Error('API failure'));

    const result = await mcpClient.callTool({
      name: 'fathom_list_meetings',
      arguments: {},
    });

    expect(result.isError).toBe(true);
  });
});
