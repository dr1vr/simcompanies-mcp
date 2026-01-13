import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export function getKnowledgeBase() {
  return `# SIM Companies Complete Game Knowledge Base

## Game Overview
SIM Companies is a business simulation game where you build and manage companies, produce resources, trade on markets, and compete with other players.

## Core Mechanics

### 1. Buildings & Production
- **Buildings**: Power plants, factories, refineries, farms, etc.
- **States**:
  - **Idle**: No production running (lightbulb icon or "Lvl X" text with no timer)
  - **Producing**: Active production with timer (shows "Xh Ym remaining")
  - **Ready**: Production complete, ready to collect (pickup/lightbulb icon)
- **Starting Production**:
  1. Click on idle building
  2. Click "Max" button to produce maximum quantity
  3. Click "Produce" button
  4. Building will show timer (e.g., "18h 30m")
- **Collecting**:
  - Click building with ready indicator
  - Resources automatically added to warehouse

### 2. Resources & Warehouse
- All produced/purchased resources stored in warehouse
- Each resource has:
  - **Quantity**: How many units you own
  - **Average Cost**: What you paid per unit on average
  - **Market Price**: Current selling price
- **Key Resources**:
  - Power (electricity)
  - Water
  - Cement
  - Limestone
  - Bricks
  - Planks
  - Steel
  - Electronics
  - And 100+ more

### 3. Market & Trading
- **Exchange**: Central marketplace for buying/selling
- **Pricing**:
  - Market driven by supply/demand
  - Prices fluctuate hourly
  - 3% exchange fee on all sales
- **Selling Strategy**:
  - Check market price before selling
  - Undercut slightly (e.g., $0.001) to sell faster
  - Minimum profit margin: 25% after fees
  - Only sell large quantities (5M+ units or $50k+ value) to optimize fees
- **Contracts**:
  - Direct sales to other players
  - No exchange fee
  - Fixed price agreed upon
  - Example: Sell Power to "ImbesSE" at $0.26/unit

### 4. Research & Development
- Unlock new buildings, products, and efficiencies
- Costs money and takes time
- Priority techs:
  - Speed upgrades (reduce production time)
  - Quality upgrades (increase output quality/price)
  - New product lines (expand offerings)

### 5. Executives
- Hire managers to boost efficiency
- Train them to improve skills
- Each provides specific bonuses (production speed, sales, etc.)

### 6. Retail Stores
- Sell products directly to consumers
- Set your own prices
- Auto-restocking needed
- Profit margins higher than exchange

### 7. Bonds & Financing
- Take loans to fund expansion
- Refinance at better rates when available
- Manage debt-to-equity ratio

### 8. Achievements & Daily Bonuses
- Daily login bonus (Sim Boosts)
- Achievement rewards (produce/sell milestones)
- Special events and seasonal bonuses

## Optimal Strategy

### Phase 1: Early Game (Level 1-20)
1. Focus on single resource chain (e.g., Power)
2. Build multiple production buildings
3. Keep production running 24/7
4. Sell at peak market prices
5. Reinvest profits into more buildings

### Phase 2: Mid Game (Level 20-50)
1. Diversify into 2-3 resource chains
2. Upgrade existing buildings
3. Start retail operations
4. Research key technologies
5. Build strategic inventory

### Phase 3: Late Game (Level 50+)
1. Vertical integration (control supply chain)
2. Multiple product lines
3. Market manipulation strategies
4. Competitive analysis
5. Empire expansion

## Automation Best Practices

### Production Cycle
- Check every 10-15 minutes for:
  - Idle buildings → Start production
  - Ready buildings → Collect output
  - Repeat continuously

### Selling Strategy
- Track price history for each resource
- Identify peak prices (top 2% of recent data)
- Sell when price is at or near peak
- Hold inventory during price drops
- Target 25%+ profit margin

### Resource Management
- Never sell: Construction units, robots (needed for upgrades)
- Always sell: Excess finished goods (power, water, cement, etc.)
- Strategic hold: Raw materials for future production

### Financial Management
- Maintain 20%+ cash reserve
- Reinvest 80% into expansion
- Refinance bonds when rates drop
- Track ROI on all investments

## UI Navigation

### Main Areas
- **Landscape/Map**: View all buildings, start production
- **Headquarters > Warehouse**: View inventory, initiate sales
- **Exchange**: View market prices, place orders
- **Headquarters > Buildings**: Manage upgrades
- **Research**: Start new tech research
- **Encyclopedia**: Game information database

### Common Selectors
- Building links: \`a[href^="/b/"]\`
- Produce button: \`button:has-text("Produce")\`
- Max button: \`button:has-text("Max")\`
- Collect/Ready indicator: Lightbulb icon or status badge
- Idle indicator: "Lvl X" text with no timer

## Anti-Detection
- Human-like delays (2-5 seconds between actions)
- Randomized click positions
- Natural browsing patterns
- Session persistence
- Error recovery without loops

## Profit Calculation
\`\`\`
Production Cost = Raw Material Costs + Building Operation
Market Price = Current exchange price
Exchange Fee = 3% of sale price
Net Profit = (Market Price × 0.97) - Production Cost
Profit Margin = Net Profit / Production Cost
Target Margin = 25%+
\`\`\`

## Common Pitfalls
1. **Selling at loss**: Always check cost vs. market price
2. **Idle buildings**: Lost production time = lost money
3. **Poor timing**: Selling during price dips
4. **Fee ignorance**: Not accounting for 3% exchange fee
5. **Cash poor**: Reinvesting too much, no emergency fund

## Advanced Techniques
1. **Price prediction**: Track historical data, identify patterns
2. **Batch selling**: Accumulate inventory, sell at peak
3. **Supply chain**: Produce inputs yourself (lower costs)
4. **Market timing**: Sell Monday-Friday (higher activity)
5. **Competitor analysis**: Learn from top players

---
This knowledge base should guide all AI decision-making for optimal gameplay.
`;
}

export async function getRecentLogs() {
  const logsPath = join(__dirname, '..', 'logs', 'activity.log');
  
  try {
    if (existsSync(logsPath)) {
      const logs = readFileSync(logsPath, 'utf-8');
      const lines = logs.split('\n').filter(Boolean);
      const recent = lines.slice(-50); // Last 50 log entries
      return recent.join('\n');
    }
  } catch (error) {
    // Logs not available yet
  }
  
  return 'No logs available yet. Start the agent to begin logging activity.';
}

export async function getStatus(gameManager) {
  const status = await gameManager.getStatus();
  return status;
}

export async function getStatistics(gameManager) {
  const stats = await gameManager.getStatus();
  
  return {
    uptime: stats.stats.uptime,
    actions_performed: stats.stats.actionsPerformed,
    decisions_made: stats.stats.decisionsYade,
    current_cash: stats.gameState.cash,
    buildings_count: stats.gameState.buildings.length,
    strategy: stats.strategy,
    is_running: stats.isRunning,
    performance: {
      cycles_per_hour: stats.stats.decisionsYade > 0 ? Math.round((stats.stats.decisionsYade / (stats.stats.uptime / 3600000)) * 100) / 100 : 0,
      efficiency: '100%', // Placeholder
    },
  };
}
