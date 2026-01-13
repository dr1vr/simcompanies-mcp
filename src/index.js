#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { GameManager } from './game-manager.js';
import { logger } from './logger.js';
import { getKnowledgeBase, getRecentLogs, getStatus, getStatistics } from './resources.js';

const server = new Server(
  {
    name: 'simcompanies-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      resources: {},
      tools: {},
    },
  }
);

// Initialize game manager
const gameManager = new GameManager();

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'simcompanies_start',
        description: 'Start the AI agent to manage your SIM Companies account autonomously. Requires username and password.',
        inputSchema: {
          type: 'object',
          properties: {
            username: {
              type: 'string',
              description: 'SIM Companies account username or email',
            },
            password: {
              type: 'string',
              description: 'SIM Companies account password',
            },
            strategy: {
              type: 'string',
              description: 'Optional strategy: "aggressive" (fast growth), "balanced" (default), or "conservative" (safe)',
              enum: ['aggressive', 'balanced', 'conservative'],
            },
          },
          required: ['username', 'password'],
        },
      },
      {
        name: 'simcompanies_stop',
        description: 'Stop the AI agent from managing the game',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'simcompanies_status',
        description: 'Get current status of the AI agent and game state',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'simcompanies_action',
        description: 'Perform a specific game action manually (overrides AI)',
        inputSchema: {
          type: 'object',
          properties: {
            action_type: {
              type: 'string',
              description: 'Type of action: "buy", "sell", "produce", "research", "hire", "upgrade"',
              enum: ['buy', 'sell', 'produce', 'research', 'hire', 'upgrade'],
            },
            parameters: {
              type: 'object',
              description: 'Action-specific parameters (e.g., {resource: "steel", amount: 100})',
            },
          },
          required: ['action_type', 'parameters'],
        },
      },
      {
        name: 'simcompanies_screenshot',
        description: 'Capture a screenshot of the current game state',
        inputSchema: {
          type: 'object',
          properties: {
            section: {
              type: 'string',
              description: 'Optional: specific section to capture (overview, market, production, research)',
            },
          },
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'simcompanies_start': {
        const { username, password, strategy = 'balanced' } = args;
        const result = await gameManager.start(username, password, strategy);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'simcompanies_stop': {
        const result = await gameManager.stop();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'simcompanies_status': {
        const status = await gameManager.getStatus();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(status, null, 2),
            },
          ],
        };
      }

      case 'simcompanies_action': {
        const { action_type, parameters } = args;
        const result = await gameManager.performAction(action_type, parameters);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'simcompanies_screenshot': {
        const { section } = args;
        const screenshot = await gameManager.captureScreenshot(section);
        return {
          content: [
            {
              type: 'image',
              data: screenshot.data,
              mimeType: 'image/png',
            },
            {
              type: 'text',
              text: `Screenshot captured: ${screenshot.path}`,
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    logger.error(`Tool execution error: ${error.message}`, { tool: name, error });
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// List available resources
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: 'simcompanies://knowledge-base',
        name: 'SIM Companies Knowledge Base',
        description: 'Comprehensive guide to game mechanics, strategies, and optimal plays',
        mimeType: 'text/markdown',
      },
      {
        uri: 'simcompanies://logs/recent',
        name: 'Recent Activity Logs',
        description: 'Last 50 AI decisions and actions',
        mimeType: 'text/plain',
      },
      {
        uri: 'simcompanies://status',
        name: 'Current Status',
        description: 'Live agent status and game state',
        mimeType: 'application/json',
      },
      {
        uri: 'simcompanies://statistics',
        name: 'Performance Statistics',
        description: 'AI performance metrics and company growth',
        mimeType: 'application/json',
      },
    ],
  };
});

// Read resource content
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  try {
    let content;
    switch (uri) {
      case 'simcompanies://knowledge-base':
        content = getKnowledgeBase();
        break;
      case 'simcompanies://logs/recent':
        content = await getRecentLogs();
        break;
      case 'simcompanies://status':
        content = JSON.stringify(await getStatus(gameManager), null, 2);
        break;
      case 'simcompanies://statistics':
        content = JSON.stringify(await getStatistics(gameManager), null, 2);
        break;
      default:
        throw new Error(`Unknown resource: ${uri}`);
    }

    return {
      contents: [
        {
          uri,
          mimeType: uri.includes('json') ? 'application/json' : uri.includes('logs') ? 'text/plain' : 'text/markdown',
          text: content,
        },
      ],
    };
  } catch (error) {
    logger.error(`Resource read error: ${error.message}`, { uri, error });
    throw error;
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  // Log to file only (stderr would interfere with MCP protocol)
  logger.info('SIM Companies MCP Server started and connected');
}

main().catch((error) => {
  // Log error to file, not stderr
  logger.error('Server startup failed', { error: error.message, stack: error.stack });
  process.exit(1);
});
