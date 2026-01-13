#!/usr/bin/env node

/**
 * Simplified MCP Server for SIM Companies
 * Minimal logging, faster startup
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { GameManager } from './game-manager.js';
import { getKnowledgeBase } from './resources.js';
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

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

const gameManager = new GameManager();

// List tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'simcompanies_start',
        description: 'Start AI agent to manage SIM Companies account',
        inputSchema: {
          type: 'object',
          properties: {
            username: { type: 'string', description: 'SIM Companies username/email' },
            password: { type: 'string', description: 'Password' },
            strategy: { 
              type: 'string', 
              description: 'Strategy: aggressive, balanced, or conservative',
              enum: ['aggressive', 'balanced', 'conservative'] 
            },
          },
          required: ['username', 'password'],
        },
      },
      {
        name: 'simcompanies_stop',
        description: 'Stop the AI agent',
        inputSchema: { type: 'object', properties: {} },
      },
      {
        name: 'simcompanies_status',
        description: 'Get current status',
        inputSchema: { type: 'object', properties: {} },
      },
      {
        name: 'simcompanies_screenshot',
        description: 'Capture game screenshot',
        inputSchema: {
          type: 'object',
          properties: {
            section: { type: 'string', description: 'Section to capture' },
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
      case 'simcompanies_start':
        const result = await gameManager.start(
          args.username,
          args.password,
          args.strategy || 'balanced'
        );
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };

      case 'simcompanies_stop':
        const stopResult = await gameManager.stop();
        return { content: [{ type: 'text', text: JSON.stringify(stopResult, null, 2) }] };

      case 'simcompanies_status':
        const status = await gameManager.getStatus();
        return { content: [{ type: 'text', text: JSON.stringify(status, null, 2) }] };

      case 'simcompanies_screenshot':
        const screenshot = await gameManager.captureScreenshot(args.section);
        return {
          content: [
            { type: 'image', data: screenshot.data, mimeType: 'image/png' },
            { type: 'text', text: `Screenshot: ${screenshot.filename}` },
          ],
        };

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [{ type: 'text', text: `Error: ${error.message}` }],
      isError: true,
    };
  }
});

// List resources
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: 'simcompanies://knowledge-base',
        name: 'SIM Companies Knowledge Base',
        description: 'Game mechanics and strategies',
        mimeType: 'text/markdown',
      },
      {
        uri: 'simcompanies://status',
        name: 'Current Status',
        description: 'Live agent status',
        mimeType: 'application/json',
      },
    ],
  };
});

// Read resources
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  let content;
  switch (uri) {
    case 'simcompanies://knowledge-base':
      content = getKnowledgeBase();
      break;
    case 'simcompanies://status':
      content = JSON.stringify(await gameManager.getStatus(), null, 2);
      break;
    default:
      throw new Error(`Unknown resource: ${uri}`);
  }

  return {
    contents: [
      {
        uri,
        mimeType: uri.includes('json') ? 'application/json' : 'text/markdown',
        text: content,
      },
    ],
  };
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(() => process.exit(1));
