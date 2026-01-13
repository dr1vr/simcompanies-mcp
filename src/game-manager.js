import puppeteer from 'puppeteer';
import { logger } from './logger.js';
import { mkdirSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const screenshotsDir = join(__dirname, '..', 'screenshots');
const sessionDir = join(__dirname, '..', 'session-data');

// Ensure directories exist
[screenshotsDir, sessionDir].forEach(dir => {
  try {
    mkdirSync(dir, { recursive: true });
  } catch (err) {}
});

export class GameManager {
  constructor() {
    this.browser = null;
    this.page = null;
    this.isRunning = false;
    this.strategy = 'balanced';
    this.gameState = {
      cash: 0,
      buildings: [],
      inventory: {},
      employees: 0,
      lastUpdate: null,
    };
    this.stats = {
      actionsPerformed: 0,
      decisionsYade: 0,
      profitGenerated: 0,
      startTime: null,
      uptime: 0,
    };
    this.loopInterval = null;
  }

  async start(username, password, strategy = 'balanced') {
    if (this.isRunning) {
      return { success: false, message: 'Agent is already running' };
    }

    try {
      logger.info('Starting SIM Companies AI agent', { username, strategy });
      this.strategy = strategy;
      this.stats.startTime = new Date();

      // Launch browser
      this.browser = await puppeteer.launch({
        headless: false, // Set to true for production
        userDataDir: sessionDir,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });

      this.page = await this.browser.newPage();
      await this.page.setViewport({ width: 1920, height: 1080 });

      // Navigate to SIM Companies
      logger.info('Navigating to SIM Companies website');
      await this.page.goto('https://www.simcompanies.com/', { 
        waitUntil: 'networkidle2',
        timeout: 30000 
      });

      // Perform login
      await this.login(username, password);

      // Start game loop
      this.isRunning = true;
      this.startGameLoop();

      return {
        success: true,
        message: 'AI agent started successfully',
        strategy: this.strategy,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      logger.error('Failed to start agent', { error: error.message });
      await this.cleanup();
      throw error;
    }
  }

  async login(username, password) {
    try {
      logger.info('Attempting login');

      // Wait for login form (adjust selectors based on actual site)
      await this.page.waitForSelector('input[type="email"], input[name="username"], input[name="email"]', { 
        timeout: 10000 
      });

      // Fill in credentials (adjust selectors as needed)
      await this.page.type('input[type="email"], input[name="username"], input[name="email"]', username);
      await this.page.type('input[type="password"], input[name="password"]', password);

      // Click login button
      await Promise.all([
        this.page.waitForNavigation({ waitUntil: 'networkidle2' }),
        this.page.click('button[type="submit"], input[type="submit"], button:has-text("Login")'),
      ]);

      logger.info('Login successful');

      // Wait a bit for dashboard to load
      await this.page.waitForTimeout(3000);

      return true;
    } catch (error) {
      logger.error('Login failed', { error: error.message });
      throw new Error(`Login failed: ${error.message}`);
    }
  }

  startGameLoop() {
    logger.info('Starting autonomous game loop');

    this.loopInterval = setInterval(async () => {
      if (!this.isRunning) {
        clearInterval(this.loopInterval);
        return;
      }

      try {
        await this.gameLoopIteration();
      } catch (error) {
        logger.error('Game loop iteration error', { error: error.message });
      }
    }, 45000); // Run every 45 seconds
  }

  async gameLoopIteration() {
    logger.info('Running game loop iteration');

    try {
      // Update game state
      await this.updateGameState();

      // Capture screenshot for analysis
      const screenshot = await this.captureScreenshot();

      // AI decision-making would happen here
      // For now, we'll log that we're analyzing
      logger.info('Analyzing game state', { 
        cash: this.gameState.cash,
        buildings: this.gameState.buildings.length 
      });

      // Perform actions based on strategy
      await this.executeStrategy();

      this.stats.decisionsYade++;
      this.stats.uptime = Date.now() - this.stats.startTime.getTime();

    } catch (error) {
      logger.error('Game loop iteration failed', { error: error.message });
    }
  }

  async updateGameState() {
    try {
      // Extract game state similar to Python version's update_game_state
      const state = await this.page.evaluate(() => {
        const result = {
          cash: 0,
          buildings: [],
          inventory: {},
          employees: 0,
          idle_buildings: 0,
          ready_buildings: 0,
          lastUpdate: new Date().toISOString(),
        };

        // Parse cash from page (usually in format $XXX,XXX)
        const cashElements = document.querySelectorAll('*');
        for (const el of cashElements) {
          const text = el.textContent?.trim() || '';
          if (text.startsWith('$') && text.match(/\$[\d,]+/)) {
            const cashStr = text.replace(/[$,]/g, '');
            const cash = parseFloat(cashStr);
            if (!isNaN(cash) && cash > 0) {
              result.cash = cash;
              break;
            }
          }
        }

        // Count idle and ready buildings from landscape
        const buildingLinks = document.querySelectorAll('a[href^="/b/"]');
        for (const link of buildingLinks) {
          const text = link.textContent?.toLowerCase() || '';
          const href = link.getAttribute('href') || '';
          
          // Idle: has "lvl" but no timer (Xh Ym format)
          if (text.includes('lvl') && !text.match(/\d+h|\d+m/) && !text.includes('producing')) {
            result.idle_buildings++;
          }
          
          // Ready: has pickup/lightbulb indicator or "collect"
          if (text.includes('pickup') || text.includes('collect') || text.includes('ready')) {
            result.ready_buildings++;
          }
          
          // Track building info
          result.buildings.push({
            id: href.replace('/b/', '').replace('/', ''),
            href: href,
            text: text.substring(0, 50),
          });
        }

        return result;
      });

      this.gameState = state;
      logger.info('Game state updated', { 
        cash: state.cash,
        idle: state.idle_buildings,
        ready: state.ready_buildings,
        buildings: state.buildings.length 
      });
    } catch (error) {
      logger.error('Failed to update game state', { error: error.message });
    }
  }

  async executeStrategy() {
    logger.info(`Executing ${this.strategy} strategy`);

    try {
      // Priority 1: Collect ready buildings
      if (this.gameState.ready_buildings > 0) {
        logger.info(`Found ${this.gameState.ready_buildings} ready buildings to collect`);
        await this.collectReadyBuildings();
      }

      // Priority 2: Start idle buildings
      if (this.gameState.idle_buildings > 0) {
        logger.info(`Found ${this.gameState.idle_buildings} idle buildings to start`);
        await this.startIdleBuildings();
      }

      // Priority 3: Sell excess inventory (based on strategy)
      if (this.strategy === 'aggressive') {
        await this.autoSellInventory();
      }

      this.stats.actionsPerformed++;
    } catch (error) {
      logger.error('Strategy execution failed', { error: error.message });
    }
  }

  async collectReadyBuildings() {
    try {
      // Find buildings with ready indicator
      const readyBuildings = await this.page.$$('a[href^="/b/"]');
      
      for (const building of readyBuildings.slice(0, 5)) { // Max 5 per cycle
        try {
          const text = await building.textContent();
          if (text.toLowerCase().includes('ready') || text.toLowerCase().includes('collect')) {
            logger.info('Collecting from ready building');
            await building.click();
            await this.page.waitForTimeout(2000);
            
            // Click collect button if present
            try {
              await this.page.click('button:has-text("Collect")', { timeout: 3000 });
              await this.page.waitForTimeout(1000);
            } catch {}
            
            // Return to map
            await this.goToMap();
          }
        } catch (err) {
          logger.debug('Error collecting from building', { error: err.message });
        }
      }
    } catch (error) {
      logger.error('Failed to collect ready buildings', { error: error.message });
    }
  }

  async startIdleBuildings() {
    try {
      const buildingLinks = await this.page.$$('a[href^="/b/"]');
      let started = 0;

      for (const link of buildingLinks) {
        if (started >= 5) break; // Max 5 buildings per cycle

        try {
          const text = await link.textContent();
          const lowerText = text.toLowerCase();

          // Check if idle (has "lvl" but no timer)
          if (lowerText.includes('lvl') && 
              !lowerText.match(/\d+h/) && 
              !lowerText.match(/\d+m/) &&
              !lowerText.includes('producing')) {
            
            logger.info('Starting idle building');
            await link.click();
            await this.page.waitForTimeout(2000);

            // Click Max button
            try {
              const maxBtn = await this.page.waitForSelector('button:has-text("Max")', { timeout: 3000 });
              if (maxBtn) {
                await maxBtn.click();
                await this.page.waitForTimeout(1000);
              }
            } catch {}

            // Click Produce button
            try {
              const produceBtn = await this.page.waitForSelector('button:has-text("Produce")', { timeout: 3000 });
              if (produceBtn) {
                const isEnabled = await produceBtn.evaluate(btn => !btn.disabled);
                if (isEnabled) {
                  await produceBtn.click();
                  await this.page.waitForTimeout(2000);
                  started++;
                  logger.info('Production started successfully');
                }
              }
            } catch {}

            // Return to map
            await this.goToMap();
          }
        } catch (err) {
          logger.debug('Error starting building', { error: err.message });
          await this.goToMap();
        }
      }

      logger.info(`Started ${started} idle buildings`);
    } catch (error) {
      logger.error('Failed to start idle buildings', { error: error.message });
    }
  }

  async goToMap() {
    try {
      if (!this.page.url().includes('/landscape')) {
        await this.page.goto('https://www.simcompanies.com/landscape/', { 
          waitUntil: 'networkidle2',
          timeout: 15000 
        });
      } else {
        // Just reload if already on map
        await this.page.reload({ waitUntil: 'networkidle2', timeout: 15000 });
      }
      await this.page.waitForTimeout(2000);
    } catch (error) {
      logger.error('Failed to navigate to map', { error: error.message });
    }
  }

  async autoSellInventory() {
    // Placeholder for warehouse selling logic
    // Based on Python version's _handle_selling
    logger.info('Auto-sell inventory (not yet implemented in this iteration)');
  }

  async performAction(actionType, parameters) {
    if (!this.isRunning || !this.page) {
      throw new Error('Agent is not running');
    }

    logger.info('Performing manual action', { actionType, parameters });

    try {
      // Execute specific action based on type
      let result;
      switch (actionType) {
        case 'buy':
          result = await this.buyResource(parameters);
          break;
        case 'sell':
          result = await this.sellResource(parameters);
          break;
        case 'produce':
          result = await this.startProduction(parameters);
          break;
        case 'research':
          result = await this.startResearch(parameters);
          break;
        case 'hire':
          result = await this.hireEmployee(parameters);
          break;
        case 'upgrade':
          result = await this.upgradeBuilding(parameters);
          break;
        default:
          throw new Error(`Unknown action type: ${actionType}`);
      }

      this.stats.actionsPerformed++;
      return { success: true, action: actionType, result };
    } catch (error) {
      logger.error('Action failed', { actionType, error: error.message });
      throw error;
    }
  }

  async buyResource(params) {
    logger.info('Buying resource', params);
    // Navigate to market and purchase
    // Implementation depends on actual game UI
    return { message: 'Resource purchase initiated', params };
  }

  async sellResource(params) {
    logger.info('Selling resource', params);
    return { message: 'Resource sale initiated', params };
  }

  async startProduction(params) {
    logger.info('Starting production', params);
    return { message: 'Production started', params };
  }

  async startResearch(params) {
    logger.info('Starting research', params);
    return { message: 'Research initiated', params };
  }

  async hireEmployee(params) {
    logger.info('Hiring employee', params);
    return { message: 'Employee hired', params };
  }

  async upgradeBuilding(params) {
    logger.info('Upgrading building', params);
    return { message: 'Building upgrade initiated', params };
  }

  async captureScreenshot(section = 'full') {
    try {
      const timestamp = Date.now();
      const filename = `screenshot-${section}-${timestamp}.png`;
      const filepath = join(screenshotsDir, filename);

      const screenshotBuffer = await this.page.screenshot({
        path: filepath,
        fullPage: section === 'full',
      });

      logger.info('Screenshot captured', { filename, section });

      return {
        path: filepath,
        filename,
        data: screenshotBuffer.toString('base64'),
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      logger.error('Screenshot failed', { error: error.message });
      throw error;
    }
  }

  async getStatus() {
    return {
      isRunning: this.isRunning,
      strategy: this.strategy,
      gameState: this.gameState,
      stats: {
        ...this.stats,
        uptime: this.isRunning ? Date.now() - this.stats.startTime?.getTime() : 0,
      },
      timestamp: new Date().toISOString(),
    };
  }

  async stop() {
    if (!this.isRunning) {
      return { success: false, message: 'Agent is not running' };
    }

    logger.info('Stopping AI agent');
    this.isRunning = false;

    if (this.loopInterval) {
      clearInterval(this.loopInterval);
      this.loopInterval = null;
    }

    await this.cleanup();

    return {
      success: true,
      message: 'AI agent stopped',
      finalStats: this.stats,
      timestamp: new Date().toISOString(),
    };
  }

  async cleanup() {
    try {
      if (this.page) {
        await this.page.close();
        this.page = null;
      }
      if (this.browser) {
        await this.browser.close();
        this.browser = null;
      }
      logger.info('Cleanup completed');
    } catch (error) {
      logger.error('Cleanup error', { error: error.message });
    }
  }
}
