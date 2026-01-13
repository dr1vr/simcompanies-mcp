# Integration Guide: Python Bot ↔ MCP Server

This guide explains how to integrate your existing Python automation with the new MCP server.

## Architecture Comparison

### Your Python Bot (`SimCo_Automation_Setup_from_Projects`)
```
Python Manager (AI_Manager)
    ↓
SimCoBrowser (Playwright/Firefox)
    ↓
SimCoBrain (OpenRouter API)
    ↓
Game Actions
```

**Strengths:**
- Proven automation logic
- Advanced AI decision-making (OpenRouter models)
- Market prediction & learning systems
- Comprehensive feature set (11 tiers)
- Battle-tested over weeks of runtime

### MCP Server (`simcompanies-mcp`)
```
Cursor (Claude Sonnet)
    ↓
MCP Protocol
    ↓
GameManager (Puppeteer/Chromium)
    ↓
Game Actions
```

**Strengths:**
- IDE integration (control from Cursor)
- Real-time monitoring & manual intervention
- Screenshot capabilities
- Tool-based architecture (modular)
- Uses Cursor's Claude directly (no separate API key needed)

## Integration Strategies

### Strategy 1: Parallel Operation (Recommended for Testing)

Run both systems simultaneously on **different accounts** or **different realms**:

**Python Bot:**
- Primary account
- Full automation (24/7)
- Complex AI decisions
- Market analysis

**MCP Server:**
- Secondary account OR monitoring mode
- Manual interventions
- Testing new strategies
- Learning from Python bot's decisions

**Setup:**
```bash
# Terminal 1: Python Bot
cd ~/Desktop/SimCo_Consolidated/SimCo_Automation_Setup_from_Projects
python perfect_ai_manager.py

# Terminal 2: MCP Server (via Cursor)
# Open Cursor, use chat to control MCP
```

### Strategy 2: MCP for Monitoring, Python for Automation

Use MCP as a **monitoring dashboard** while Python does the heavy lifting:

**Python Bot:**
- Handles all automation
- Runs headless

**MCP Server:**
- Read-only mode
- Take screenshots
- Query status
- Manual overrides when needed

**Implementation:**
1. Keep Python bot running
2. Use MCP tools with `readonly: true` (future feature)
3. Use `simcompanies_screenshot` to see what Python is doing
4. Use `simcompanies_status` to check metrics

### Strategy 3: Full Migration (Advanced)

Gradually migrate Python features to MCP:

**Phase 1: Core Features** ✅ (Current)
- Login automation
- Building management
- Production cycling

**Phase 2: Market Intelligence** (TODO)
- Price tracking
- Profit calculations
- Sell optimization

**Phase 3: Advanced AI** (TODO)
- Learning systems
- Competitor analysis
- Predictive analytics

**Phase 4: Feature Parity** (TODO)
- Research management
- Executive hiring
- Retail operations
- Bond refinancing

## Sharing Knowledge Between Systems

### Export Python's Market Data to MCP

Your Python bot has excellent market prediction. Share it with MCP:

**In Python (`core/learning.py`):**
```python
# Add export function
def export_market_predictions(self):
    predictions = {
        resource: {
            'predicted_peak': self.get_predicted_peak(resource),
            'confidence': self.get_confidence(resource),
            'recommendation': 'buy' if self.should_buy(resource) else 'sell'
        }
        for resource in Config.WATCHED_RESOURCES
    }
    
    # Write to shared file
    with open('../simcompanies-mcp/shared-data/market_predictions.json', 'w') as f:
        json.dump(predictions, f)
```

**In MCP (`src/game-manager.js`):**
```javascript
async loadMarketPredictions() {
  try {
    const data = readFileSync('../shared-data/market_predictions.json', 'utf-8');
    this.marketPredictions = JSON.parse(data);
    logger.info('Loaded market predictions from Python bot');
  } catch (err) {
    logger.warn('No market predictions available');
  }
}
```

### Use MCP to Feed Data to Python

MCP can capture screenshots and game state for Python's learning:

**In MCP:** Take frequent screenshots
```javascript
// Every iteration
await gameManager.captureScreenshot(`state_${timestamp}.png`);
```

**In Python:** Use screenshots for training
```python
# Enhance learning with MCP-captured states
def learn_from_mcp_screenshots(self):
    screenshots_dir = '../simcompanies-mcp/screenshots/'
    for img in os.listdir(screenshots_dir):
        # Analyze screenshot
        # Update learning model
```

## Hybrid Command Center

Create a unified control interface in Cursor:

```
┌─────────────────────────────────────────┐
│  Cursor Chat (You)                      │
├─────────────────────────────────────────┤
│                                         │
│  MCP Tools:                             │
│  - simcompanies_status                  │
│  - simcompanies_screenshot              │
│  - simcompanies_action                  │
│                                         │
│  Python Bot Status:                     │
│  - Read logs/dashboard_stats.json       │
│  - View logs/dashboard.html             │
│  - Execute shell commands               │
│                                         │
└─────────────────────────────────────────┘
```

**Example Cursor Commands:**

```
"Show me status of both the Python bot and MCP server"

"Take a screenshot of the current game state"

"What does the Python bot's market prediction say about power prices?"

"Manually sell 1M power units using MCP while Python bot handles everything else"
```

## Best Practices

### DO:
✅ Run Python bot on your main profit-generating account
✅ Use MCP for testing new strategies
✅ Share market data between systems
✅ Use MCP for manual interventions
✅ Keep both systems' logs for comparison

### DON'T:
❌ Run both on same account simultaneously (conflicting actions)
❌ Disable Python bot if it's making money
❌ Expect feature parity immediately
❌ Ignore Python's proven strategies

## Migration Checklist

If you decide to fully migrate to MCP:

- [ ] Export all Python configuration to MCP
- [ ] Port market prediction algorithms
- [ ] Port learning systems
- [ ] Port competitor analysis
- [ ] Test MCP for 48 hours alongside Python
- [ ] Verify profit metrics match or exceed Python
- [ ] Gradually reduce Python's role
- [ ] Full cutover

## Code Reuse

### From Python to JavaScript

Many Python patterns translate directly:

**Python:**
```python
def _get_idle_count(self):
    page_text = self.page.content()
    match = re.search(r'Idle buildings:\s*(\d+)', page_text, re.IGNORECASE)
    return int(match.group(1)) if match else 0
```

**JavaScript (MCP):**
```javascript
async getIdleCount() {
  const pageText = await this.page.content();
  const match = pageText.match(/Idle buildings:\s*(\d+)/i);
  return match ? parseInt(match[1]) : 0;
}
```

### Shared Selectors

Both systems use similar selectors. Create a shared reference:

**`SELECTORS.md`:**
```markdown
## Buildings
- Building link: `a[href^="/b/"]`
- Produce button: `button:has-text("Produce")`
- Max button: `button:has-text("Max")`

## Warehouse
- Resource items: `.warehouse-item`
- Sell button: `button:has-text("Sell on the exchange")`
```

## Performance Comparison

Track metrics from both systems:

| Metric | Python Bot | MCP Server | Winner |
|--------|-----------|------------|--------|
| Uptime | 99.9% | TBD | Python |
| Response Time | ~12s | TBD | TBD |
| Actions/Hour | ~5 | TBD | TBD |
| Profit/Day | $600k+ | TBD | Python |
| Setup Time | 5min | 2min | MCP |
| IDE Integration | ❌ | ✅ | MCP |

## Future Enhancements

### Planned MCP Features

1. **AI Integration**
   - Add OpenRouter support (like Python bot)
   - Use Claude vision via Anthropic API
   - Implement learning systems

2. **Market Intelligence**
   - Price history tracking
   - Prediction algorithms
   - Profit optimization

3. **Advanced Features**
   - Research management
   - Executive hiring
   - Retail operations
   - Multi-realm support

### Contributing Python Features

Want to port a feature from Python to MCP? Here's how:

1. Identify the Python module (e.g., `core/learning.py`)
2. Create equivalent in MCP (e.g., `src/learning.js`)
3. Translate Python → JavaScript
4. Test in parallel
5. Update documentation

## Support & Questions

- Python Bot Issues: Check `logs/simco_ultimate.log`
- MCP Issues: Check `simcompanies-mcp/logs/error.log`
- Integration Questions: Compare both logs for timing

---

**The goal is not to replace your working Python bot, but to enhance it with Cursor integration and provide a modern TypeScript/JavaScript alternative for future development.**
