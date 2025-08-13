const { World, setWorldConstructor } = require('@cucumber/cucumber');
const { chromium, firefox, webkit } = require('@playwright/test');
const { getEnvironmentConfig } = require('../config/environments');
const { logger } = require('../utils/Logger');
const { HomePage } = require('../pages/HomePage');
const { LoginPage } = require('../pages/LoginPage');
const { MarketPage } = require('../pages/MarketPage');
const { APIHelpers } = require('../utils/APIHelpers');

class CustomWorld extends World {
  constructor(options) {
    super(options);
    this.browser = null;
    this.context = null;
    this.page = null;
    this.environmentConfig = getEnvironmentConfig();
    this.apiHelpers = new APIHelpers();
    this.pages = {
      home: null,
      login: null,
      market: null,
    };
    this.testData = {};
    this.screenshots = [];

    logger.info(`World initialized for environment: ${this.environmentConfig.name}`);
  }

  async initializeBrowser(browserType = process.env.BROWSER || 'chromium') {
    try {
      switch (browserType) {
        case 'chromium':
          this.browser = await chromium.launch({
            headless: this.environmentConfig.headless,
            slowMo: this.environmentConfig.slowMo,
          });
          break;
        case 'firefox':
          this.browser = await firefox.launch({
            headless: this.environmentConfig.headless,
            slowMo: this.environmentConfig.slowMo,
          });
          break;
        case 'webkit':
          this.browser = await webkit.launch({
            headless: this.environmentConfig.headless,
            slowMo: this.environmentConfig.slowMo,
          });
          break;
      }

      this.context = await this.browser.newContext({
        viewport: this.environmentConfig.viewport,
        ignoreHTTPSErrors: true,
        args: ['--incognito', '--start-maximized', '--disable-web-security'],
      });

      this.page = await this.context.newPage();

      // Set default timeout
      this.page.setDefaultTimeout(this.environmentConfig.timeout);

      // Initialize page objects
      if (this.page) {
        this.pages.home = new HomePage(this.page);
        this.pages.login = new LoginPage(this.page);
        this.pages.market = new MarketPage(this.page);
      }

      logger.info(`Browser ${browserType} initialized successfully`);
    } catch (error) {
      logger.error(error, 'Browser initialization');
      throw error;
    }
  }

  async takeScreenshot(name) {
    if (!this.page) {
      throw new Error('Page not initialized');
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `screenshots/${name}_${timestamp}.png`;

    await this.page.screenshot({ path: filename });
    this.screenshots.push(filename);

    logger.info(`Screenshot taken: ${filename}`);
    return filename;
  }

  async logTestData(key, value) {
    this.testData[key] = value;
    logger.info(`Test data logged: ${key} = ${JSON.stringify(value)}`);
  }

  async getTestData(key) {
    return this.testData[key];
  }

  async cleanup() {
    try {
      if (this.page) {
        await this.page.close();
      }
      if (this.context) {
        await this.context.close();
      }
      if (this.browser) {
        await this.browser.close();
      }
      if (this.apiHelpers) {
        await this.apiHelpers.close();
      }

      logger.info('World cleanup completed');
    } catch (error) {
      logger.error(error, 'World cleanup');
    }
  }

  async waitForElement(selector, timeout) {
    if (!this.page) {
      throw new Error('Page not initialized');
    }

    const waitTimeout = timeout || this.environmentConfig.timeout;
    await this.page.waitForSelector(selector, { timeout: waitTimeout });
  }

  async isElementVisible(selector) {
    if (!this.page) {
      return false;
    }

    try {
      const element = this.page.locator(selector);
      return await element.isVisible();
    } catch {
      return false;
    }
  }

  async clickElement(selector) {
    if (!this.page) {
      throw new Error('Page not initialized');
    }

    await this.page.click(selector);
    logger.logElementInteraction('click', selector, true);
  }

  async fillInput(selector, text) {
    if (!this.page) {
      throw new Error('Page not initialized');
    }

    await this.page.fill(selector, text);
    logger.logElementInteraction('fill', selector, true);
  }

  async getElementText(selector) {
    if (!this.page) {
      throw new Error('Page not initialized');
    }

    const element = this.page.locator(selector);
    return (await element.textContent()) || '';
  }

  async navigateTo(url) {
    if (!this.page) {
      throw new Error('Page not initialized');
    }

    const fullUrl = url.startsWith('http') ? url : `${this.environmentConfig.baseUrl}${url}`;
    await this.page.goto(fullUrl);

    const pageTitle = await this.page.title();
    logger.logPageNavigation(fullUrl, pageTitle);
  }

  async waitForNavigation() {
    if (!this.page) {
      throw new Error('Page not initialized');
    }

    await this.page.waitForLoadState('networkidle');
  }

  async getCurrentUrl() {
    if (!this.page) {
      throw new Error('Page not initialized');
    }

    return this.page.url();
  }

  async getPageTitle() {
    if (!this.page) {
      throw new Error('Page not initialized');
    }

    return this.page.title();
  }
}

setWorldConstructor(CustomWorld);

module.exports = { CustomWorld };
