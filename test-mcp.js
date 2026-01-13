#!/usr/bin/env node

/**
 * Test script for SIM Companies MCP Server
 * Run this to verify the MCP server starts correctly
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const serverPath = join(__dirname, 'src', 'index.js');

console.log('🧪 Testing SIM Companies MCP Server...\n');
console.log(`Server path: ${serverPath}\n`);

// Spawn the server
const server = spawn('node', [serverPath], {
  stdio: ['pipe', 'pipe', 'inherit'],
});

let startupComplete = false;

// Send initialization message
setTimeout(() => {
  console.log('📤 Sending initialization request...');
  
  const initRequest = {
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: {
        name: 'test-client',
        version: '1.0.0',
      },
    },
  };
  
  server.stdin.write(JSON.stringify(initRequest) + '\n');
}, 500);

// Listen for responses
server.stdout.on('data', (data) => {
  const lines = data.toString().split('\n').filter(Boolean);
  
  lines.forEach((line) => {
    try {
      const response = JSON.parse(line);
      console.log('📥 Received:', JSON.stringify(response, null, 2));
      
      if (response.result && response.result.serverInfo) {
        console.log('\n✅ MCP Server initialized successfully!');
        console.log(`   Server: ${response.result.serverInfo.name}`);
        console.log(`   Version: ${response.result.serverInfo.version}`);
        startupComplete = true;
        
        // Request tools list
        setTimeout(() => {
          console.log('\n📤 Requesting tools list...');
          const toolsRequest = {
            jsonrpc: '2.0',
            id: 2,
            method: 'tools/list',
          };
          server.stdin.write(JSON.stringify(toolsRequest) + '\n');
        }, 500);
      }
      
      if (response.result && response.result.tools) {
        console.log(`\n✅ Found ${response.result.tools.length} tools:`);
        response.result.tools.forEach((tool) => {
          console.log(`   - ${tool.name}: ${tool.description}`);
        });
        
        // Request resources list
        setTimeout(() => {
          console.log('\n📤 Requesting resources list...');
          const resourcesRequest = {
            jsonrpc: '2.0',
            id: 3,
            method: 'resources/list',
          };
          server.stdin.write(JSON.stringify(resourcesRequest) + '\n');
        }, 500);
      }
      
      if (response.result && response.result.resources) {
        console.log(`\n✅ Found ${response.result.resources.length} resources:`);
        response.result.resources.forEach((resource) => {
          console.log(`   - ${resource.name}: ${resource.description}`);
        });
        
        console.log('\n🎉 All tests passed! MCP server is working correctly.');
        console.log('\n📝 Next steps:');
        console.log('   1. Restart Cursor to load the MCP server');
        console.log('   2. Open a new Cursor chat');
        console.log('   3. Try: "Can you see the simcompanies MCP tools?"');
        console.log('   4. Start automation: "Start managing my SIM Companies with username X and password Y"');
        
        setTimeout(() => {
          server.kill();
          process.exit(0);
        }, 1000);
      }
    } catch (err) {
      // Not JSON, might be log output
      if (line.trim()) {
        console.log('   ', line);
      }
    }
  });
});

server.on('error', (error) => {
  console.error('❌ Server error:', error);
  process.exit(1);
});

server.on('close', (code) => {
  if (!startupComplete) {
    console.error(`❌ Server exited with code ${code}`);
    process.exit(1);
  }
});

// Timeout after 30 seconds (MCP server takes time to start with Puppeteer)
setTimeout(() => {
  if (!startupComplete) {
    console.error('❌ Timeout: Server did not respond within 30 seconds');
    console.error('   This might be normal if Puppeteer is downloading Chromium.');
    console.error('   Try running again: node test-mcp.js');
    server.kill();
    process.exit(1);
  }
}, 30000);
