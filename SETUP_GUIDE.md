# SIM Companies MCP Server - Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
cd /Users/anon/Desktop/The\ Base\ Of\ Operations/simcompanies-mcp
npm install
```

### 2. Configure MCP Server in Cursor

#### Option A: Using Cursor's MCP Settings UI
1. Open Cursor Settings (Cmd+,)
2. Search for "MCP" or go to "Features > Model Context Protocol"
3. Click "Edit Config"
4. Add this configuration:

```json
{
  "mcpServers": {
    "simcompanies": {
      "command": "node",
      "args": [
        "/Users/anon/Desktop/The Base Of Operations/simcompanies-mcp/src/index.js"
      ]
    }
  }
}
```

#### Option B: Manual Configuration
Edit the MCP settings file directly:

**File Location:**
```
~/Library/Application Support/Cursor/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json
```

**Add this configuration:**
```json
{
  "mcpServers": {
    "simcompanies": {
      "command": "node",
      "args": [
        "/Users/anon/Desktop/The Base Of Operations/simcompanies-mcp/src/index.js"
      ],
      "env": {}
    }
  }
}
```

### 3. Restart Cursor
Close and reopen Cursor for the MCP server to be recognized.

### 4. Verify Installation

In Cursor, open a new chat and ask:
```
Can you see the simcompanies MCP tools?
```

Claude should respond confirming it has access to tools like:
- `simcompanies_start`
- `simcompanies_stop`
- `simcompanies_status`
- `simcompanies_screenshot`

## Usage Examples

### Start the AI Agent

**In Cursor, tell Claude:**
```
Start managing my SIM Companies account.
Username: your_email@example.com
Password: your_password
Strategy: balanced
```

Claude will call the `simcompanies_start` tool and begin autonomous gameplay.

### Check Status

```
What's the status of my SIM Companies automation?
```

### Take a Screenshot

```
Show me what's happening in the game right now
```

### Perform Manual Action

```
Buy 10,000 units of steel from the market
```

Claude will use `simcompanies_action` with appropriate parameters.

### Stop the Agent

```
Stop managing my SIM Companies account
```

## Available Tools

### 1. simcompanies_start
**Description:** Start the AI agent to manage your account autonomously

**Parameters:**
- `username` (required): Your SIM Companies email/username
- `password` (required): Your password
- `strategy` (optional): "aggressive", "balanced" (default), or "conservative"

**Example:**
```
Start SIM Companies automation with username "player@example.com", password "mypass123", strategy "aggressive"
```

### 2. simcompanies_stop
**Description:** Stop the AI agent

**Example:**
```
Stop the SIM Companies bot
```

### 3. simcompanies_status
**Description:** Get current status and game state

**Example:**
```
What's my company status?
```

**Returns:**
- Running state
- Current strategy
- Cash amount
- Buildings status (idle/active/ready)
- Statistics (actions performed, uptime, etc.)

### 4. simcompanies_action
**Description:** Perform a specific manual action

**Parameters:**
- `action_type`: "buy", "sell", "produce", "research", "hire", "upgrade"
- `parameters`: Object with action-specific data

**Example:**
```json
{
  "action_type": "sell",
  "parameters": {
    "resource": "power",
    "amount": 1000000,
    "price": 0.28
  }
}
```

### 5. simcompanies_screenshot
**Description:** Capture current game state

**Parameters:**
- `section` (optional): "overview", "market", "production", "research", or "full"

**Example:**
```
Take a screenshot of the production facilities
```

## Available Resources

### 1. simcompanies://knowledge-base
Complete game mechanics guide covering:
- Building management
- Production cycles
- Market trading strategies
- Resource optimization
- Profit calculations

**Access in Cursor:**
```
Show me the SIM Companies knowledge base
```

### 2. simcompanies://logs/recent
Last 50 AI decisions and actions

**Access in Cursor:**
```
Show me recent bot activity
```

### 3. simcompanies://status
Live agent status JSON

### 4. simcompanies://statistics
Performance metrics and company growth stats

## How It Works

### Architecture
```
┌─────────────────┐
│  Cursor IDE     │
│    (Claude)     │
└────────┬────────┘
         │ MCP Protocol (stdio)
         │
┌────────▼────────────────────────┐
│  SIM Companies MCP Server       │
│  - Tool Handlers                │
│  - Resource Providers           │
│  - Game Manager                 │
└────────┬────────────────────────┘
         │
┌────────▼────────┐
│   Puppeteer     │
│  (Browser Auto) │
└────────┬────────┘
         │
┌────────▼────────────┐
│  SIM Companies      │
│  (simcompanies.com) │
└─────────────────────┘
```

### Automation Loop

1. **Login**: Puppeteer logs into SIM Companies
2. **Perceive**: Capture screenshot + analyze DOM elements
3. **Decide**: Determine optimal action based on game state
4. **Act**: Execute action (click, type, navigate)
5. **Repeat**: Every 45 seconds

### Decision Priority

1. **Collect daily bonuses** (achievements, boosts)
2. **Collect ready production** (completed buildings)
3. **Start idle production** (maximize uptime)
4. **Sell inventory** (when prices are favorable)
5. **Optimize operations** (research, upgrades)

## Strategies

### Conservative
- Only produce when inventory is low
- Sell only at proven peak prices
- Maintain large cash reserve (50%+)
- Risk-averse expansion

### Balanced (Default)
- Consistent production cycles
- Sell at good prices (top 10% of recent history)
- Moderate cash reserve (20-30%)
- Steady expansion

### Aggressive
- Maximum production at all times
- Sell frequently at any profit
- Minimal cash reserve (5-10%)
- Rapid expansion and risk-taking

## Troubleshooting

### MCP Server Not Showing in Cursor

1. Check the config file path is correct
2. Ensure Node.js is installed: `node --version`
3. Verify MCP settings file exists
4. Restart Cursor completely
5. Check Cursor's Developer Tools (Cmd+Opt+I) for errors

### "Login Failed" Error

- Verify username/password are correct
- Check if SIM Companies website is accessible
- Try headless: false in game-manager.js to see what's happening
- Check screenshots/ folder for login_fail_*.png images

### Bot Gets Stuck

- The bot has anti-stuck logic (reloads after 3 identical actions)
- Manual restart: Stop the agent and start again
- Check logs/error.log for details

### Performance Issues

- Reduce check interval in game-manager.js (currently 45s)
- Enable headless mode (faster than visible browser)
- Close other resource-intensive applications

## Advanced Configuration

### Custom Check Interval

Edit `src/game-manager.js`:
```javascript
}, 45000); // Change from 45 seconds to desired interval
```

### Enable Visible Browser (for debugging)

Edit `src/game-manager.js`:
```javascript
this.browser = await puppeteer.launch({
  headless: false, // Set to false to see browser
  // ...
});
```

### Custom Selectors

If SIM Companies updates their UI, you may need to update selectors in:
- `src/game-manager.js` - DOM queries
- `src/resources.js` - Knowledge base

## Integration with Your Existing Python Automation

You can run both systems in parallel:
- **Python bot**: Handles complex AI decisions, market analysis
- **MCP server**: Provides Cursor integration, manual control

Or migrate gradually:
1. Start with Python bot for proven automation
2. Use MCP for monitoring and manual interventions
3. Eventually transition fully to MCP + Cursor

## Security Notes

- Credentials are stored in memory only (not written to disk)
- Screenshots saved locally in `screenshots/` folder
- Logs saved locally in `logs/` folder
- No data transmitted except to simcompanies.com
- MCP uses stdio (local communication with Cursor)

## Support

For issues:
1. Check `logs/error.log`
2. Review `logs/activity.log`
3. Check screenshots for visual debugging
4. Verify game website hasn't changed structure

## Next Steps

1. ✅ Complete this setup guide
2. Test basic commands in Cursor
3. Start with "balanced" strategy
4. Monitor for first hour
5. Adjust strategy based on results
6. Enable aggressive mode for maximum growth

---

**You now have SIM Companies automation integrated directly into your Cursor IDE!** 🎮🤖
