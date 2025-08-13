const { logger } = require('./Logger');

class BrowserSelector {
  constructor() {
    this.browsers = ['chromium', 'firefox', 'edge'];

    this.mobileBrowsers = ['Mobile Chrome', 'Mobile Safari', 'Tablet'];

    this.allBrowsers = [...this.browsers, ...this.mobileBrowsers];
  }

  /**
   * Get a random browser from the available browsers
   * @param {boolean} includeMobile - Whether to include mobile browsers
   * @returns {string} Random browser name
   */
  getRandomBrowser(includeMobile = true) {
    const availableBrowsers = includeMobile ? this.allBrowsers : this.browsers;
    const randomIndex = Math.floor(Math.random() * availableBrowsers.length);
    const selectedBrowser = availableBrowsers[randomIndex];

    logger.info('Random browser selected', {
      browser: selectedBrowser,
      includeMobile,
    });

    return selectedBrowser;
  }

  /**
   * Get a random desktop browser only
   * @returns {string} Random desktop browser name
   */
  getRandomDesktopBrowser() {
    return this.getRandomBrowser(false);
  }

  /**
   * Get a random mobile browser only
   * @returns {string} Random mobile browser name
   */
  getRandomMobileBrowser() {
    const randomIndex = Math.floor(Math.random() * this.mobileBrowsers.length);
    const selectedBrowser = this.mobileBrowsers[randomIndex];

    logger.info('Random mobile browser selected', { browser: selectedBrowser });
    return selectedBrowser;
  }

  /**
   * Get browser by environment variable
   * @returns {string} Browser name from environment or random if not specified
   */
  getBrowserByEnvironment() {
    const envBrowser = process.env.BROWSER;

    if (envBrowser && this.allBrowsers.includes(envBrowser)) {
      logger.info('Browser selected from environment', { browser: envBrowser });
      return envBrowser;
    }

    logger.info('No valid browser in environment, selecting random', { envBrowser });
    return this.getRandomBrowser();
  }

  /**
   * Get browser by parameter
   * @param {string} browserParam - Browser parameter
   * @returns {string} Browser name or random if parameter is invalid
   */
  getBrowserByParameter(browserParam) {
    if (browserParam && this.allBrowsers.includes(browserParam)) {
      logger.info('Browser selected by parameter', { browser: browserParam });
      return browserParam;
    }

    logger.info('Invalid browser parameter, selecting random', { browserParam });
    return this.getRandomBrowser();
  }

  /**
   * Get browser configuration for Playwright
   * @param {string} browserName - Name of the browser
   * @returns {Object} Browser configuration object
   */
  getBrowserConfig(browserName) {
    const configs = {
      chromium: {
        name: 'chromium',
        use: {
          channel: 'chrome',
          viewport: { width: 1920, height: 1080 },
          launchOptions: {
            args: [
              '--incognito',
              '--start-maximized',
              '--disable-web-security',
              '--disable-features=VizDisplayCompositor',
              '--no-sandbox',
              '--disable-setuid-sandbox',
            ],
          },
        },
      },
      firefox: {
        name: 'firefox',
        use: {
          viewport: { width: 1920, height: 1080 },
          launchOptions: {
            args: ['--private', '--start-maximized', '--disable-web-security'],
          },
        },
      },
      edge: {
        name: 'edge',
        use: {
          channel: 'msedge',
          viewport: { width: 1920, height: 1080 },
          launchOptions: {
            args: ['--inprivate', '--start-maximized', '--disable-web-security'],
          },
        },
      },
      'Mobile Chrome': {
        name: 'Mobile Chrome',
        use: {
          viewport: { width: 393, height: 851 },
          launchOptions: {
            args: ['--incognito', '--disable-web-security'],
          },
        },
      },
      'Mobile Safari': {
        name: 'Mobile Safari',
        use: {
          viewport: { width: 390, height: 844 },
          launchOptions: {
            args: ['--private', '--disable-web-security'],
          },
        },
      },
      Tablet: {
        name: 'Tablet',
        use: {
          viewport: { width: 1024, height: 768 },
          launchOptions: {
            args: ['--incognito', '--disable-web-security'],
          },
        },
      },
    };

    return configs[browserName] || configs.chromium;
  }

  /**
   * Get all available browsers
   * @returns {Array} Array of all browser names
   */
  getAllBrowsers() {
    return [...this.allBrowsers];
  }

  /**
   * Get only desktop browsers
   * @returns {Array} Array of desktop browser names
   */
  getDesktopBrowsers() {
    return [...this.browsers];
  }

  /**
   * Get only mobile browsers
   * @returns {Array} Array of mobile browser names
   */
  getMobileBrowsers() {
    return [...this.mobileBrowsers];
  }

  /**
   * Check if browser is mobile
   * @param {string} browserName - Name of the browser
   * @returns {boolean} True if mobile browser
   */
  isMobileBrowser(browserName) {
    return this.mobileBrowsers.includes(browserName);
  }

  /**
   * Check if browser is desktop
   * @param {string} browserName - Name of the browser
   * @returns {boolean} True if desktop browser
   */
  isDesktopBrowser(browserName) {
    return this.browsers.includes(browserName);
  }
}

module.exports = { BrowserSelector };
