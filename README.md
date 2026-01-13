# SIM Companies MCP Server

An MCP (Model Context Protocol) server that enables Claude AI to autonomously play and manage your SIM Companies game directly from Cursor IDE.

## Features

- 🤖 **Autonomous Game Management**: Claude controls your SIM Companies account
- 🎮 **Browser Automation**: Full Puppeteer integration for web interaction
- 📚 **Knowledge Base**: Comprehensive game mechanics as MCP resources
- 🔧 **MCP Tools**: Start, stop, check status, and monitor AI gameplay
- 📊 **Real-time Logs**: View AI decisions and actions as resources
- 🔒 **Secure**: Credentials stored locally, never transmitted

## Installation

```bash
npm install
```

## Configuration

Add to your Cursor MCP settings (`~/Library/Application Support/Cursor/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json`):

```json
{
  "mcpServers": {
    "simcompanies": {
      "command": "node",
      "args": ["/Users/anon/Desktop/The Base Of Operations/simcompanies-mcp/src/index.js"],
      "env": {}
    }
  }
}
```

## Usage

Once configured, you can use these tools in Cursor with Claude:

### Tools

- **`simcompanies_start`**: Start the AI agent
  - Parameters: `username`, `password`, `strategy` (optional)
  
- **`simcompanies_stop`**: Stop the AI agent

- **`simcompanies_status`**: Get current status and statistics

- **`simcompanies_action`**: Perform a specific game action
  - Parameters: `action_type`, `parameters`

- **`simcompanies_screenshot`**: Capture current game state

### Resources

- **`simcompanies://knowledge-base`**: Complete game mechanics guide
- **`simcompanies://logs/recent`**: Recent AI activity logs
- **`simcompanies://status`**: Live agent status
- **`simcompanies://statistics`**: Performance statistics

## Example Conversation

```
You: "Start managing my SIM Companies account. Username: player123, Password: mypassword"

Claude: *uses simcompanies_start tool*
"I've started managing your account. Currently analyzing your company state..."

You: "What's the status?"

Claude: *uses simcompanies_status tool*
"Your company has $50,000 cash, producing steel and electronics..."
```

## Architecture

- **MCP Server**: Stdio transport for Cursor integration
- **Game Engine**: Puppeteer-based browser automation
- **AI Decision Loop**: Screenshot → Analyze → Act → Repeat
- **Knowledge System**: Pre-loaded game mechanics for optimal decisions

## How It Works

1. **Tool Call**: You ask Claude to manage your game
2. **Browser Launch**: Puppeteer opens SIM Companies website
3. **Login**: Automated login with your credentials
4. **AI Loop**: 
   - Capture screenshot of game state
   - Claude analyzes (prices, resources, opportunities)
   - Makes decisions (buy, sell, research, expand)
   - Executes actions via Puppeteer
   - Repeats every 30-60 seconds

## Safety Features

- Manual stop command available anytime
- All actions logged for audit
- Screenshot history maintained
- Configurable action limits

## Requirements

- Node.js 18+
- Cursor IDE with MCP support
- Chrome/Chromium (auto-installed with Puppeteer)
- SIM Companies account

## License

MIT
