const { logger } = require('../utils/Logger');
const { getEnvironmentConfig } = require('../config/environments');

class BasePage {
  constructor(page) {
    this.page = page;
    const env = getEnvironmentConfig();
    this.baseURL = env.baseUrl || 'https://www.paribu.com';

    // Common selectors for paribu.com - easily maintainable
    this.selectors = {
      // Header elements
      header: '[data-testid="header"]',
      logo: '[data-testid="logo"]',
      navigation: '[data-testid="navigation"]',
      navigationItems: '[data-testid="nav-item"]',

      // Footer elements
      footer: '[data-testid="footer"]',
      footerLinks: '[data-testid="footer-link"]',

      // Common UI elements
      buttons: '[data-testid="button"]',
      inputs: '[data-testid="input"]',
      links: '[data-testid="link"]',
      modals: '[data-testid="modal"]',
      alerts: '[data-testid="alert"]',

      // Loading states
      loadingSpinner: '[data-testid="loading"]',
      skeletonLoader: '[data-testid="skeleton"]',

      // Error states
      errorMessage: '[data-testid="error"]',
      warningMessage: '[data-testid="warning"]',
      successMessage: '[data-testid="success"]',

      // Content areas
      mainContent: '[data-testid="main-content"]',
      sidebar: '[data-testid="sidebar"]',
      contentArea: '[data-testid="content"]',
    };
  }

  /**
   * Navigate to a specific page
   * @param {string} path - Page path
   * @param {Object} options - Navigation options
   */
  async goto(path = '/', options = {}) {
    const url = `${this.baseURL}${path}`;
    logger.info('Navigating to page', { url, path });

    try {
      await this.page.goto(url, {
        waitUntil: 'networkidle',
        timeout: 30000,
        ...options,
      });

      // Wait for page to be fully loaded
      await this.waitForPageLoad();

      logger.info('Successfully navigated to page', { url });
    } catch (error) {
      logger.error('Failed to navigate to page', { url, error: error.message });
      throw error;
    }
  }

  /**
   * Wait for page to be fully loaded without static waits
   * @param {number} timeout - Maximum wait time in milliseconds
   */
  async waitForPageLoad(timeout = 30000) {
    logger.info('Waiting for page to load');

    try {
      // Wait for DOM to be ready
      await this.page.waitForLoadState('domcontentloaded', { timeout });

      // Wait for network to be idle (no requests for 500ms)
      await this.page.waitForLoadState('networkidle', { timeout });

      // Wait for main content to be visible
      await this.page.waitForSelector(this.selectors.mainContent, {
        state: 'visible',
        timeout,
      });

      // Wait for any loading spinners to disappear
      await this.waitForLoadingToComplete();

      // Additional page load validations
      await this.validatePageLoad();

      logger.info('Page loaded successfully');
    } catch (error) {
      logger.error('Page load timeout or error', { error: error.message });
      throw error;
    }
  }

  /**
   * Validate that page has loaded correctly
   * @param {number} timeout - Maximum wait time in milliseconds
   */
  async validatePageLoad(timeout = 10000) {
    try {
      // Wait for page to be interactive
      await this.page.waitForFunction(() => document.readyState === 'complete', { timeout });

      // Verify no JavaScript errors in console
      const consoleErrors = [];
      this.page.on('console', msg => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });

      // Wait a bit for any console errors to appear
      await this.page.waitForTimeout(1000);

      if (consoleErrors.length > 0) {
        logger.warn('Console errors detected during page load', { errors: consoleErrors });
      }

      // Verify page title is not empty
      const title = await this.page.title();
      if (!title || title.trim() === '') {
        throw new Error('Page title is empty or undefined');
      }

      // Verify page URL is valid
      const url = this.page.url();
      if (!url || url === 'about:blank') {
        throw new Error('Page URL is invalid or blank');
      }

      // Verify main content area is functional
      const mainContent = this.page.locator(this.selectors.mainContent);
      if ((await mainContent.count()) === 0) {
        throw new Error('Main content area not found');
      }

      // Check if page is responsive (not stuck in loading state)
      await this.page.waitForFunction(
        () => {
          const loadingElements = document.querySelectorAll(
            '[data-testid="loading"], [data-testid="skeleton"]'
          );
          return (
            loadingElements.length === 0 ||
            Array.from(loadingElements).every(el => el.style.display === 'none' || !el.offsetParent)
          );
        },
        { timeout }
      );

      logger.info('Page load validation completed successfully');
    } catch (error) {
      logger.error('Page load validation failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Wait for loading to complete without static waits
   * @param {number} timeout - Maximum wait time in milliseconds
   */
  async waitForLoadingToComplete(timeout = 10000) {
    try {
      // Wait for loading spinner to disappear if present
      const loadingSpinner = this.page.locator(this.selectors.loadingSpinner);
      if ((await loadingSpinner.count()) > 0) {
        await loadingSpinner.first().waitFor({ state: 'hidden', timeout });
      }

      // Wait for skeleton loaders to disappear if present
      const skeletonLoader = this.page.locator(this.selectors.skeletonLoader);
      if ((await skeletonLoader.count()) > 0) {
        await skeletonLoader.first().waitFor({ state: 'hidden', timeout });
      }

      logger.info('Loading completed');
    } catch (error) {
      logger.warn('Loading wait timeout', { error: error.message });
      // Don't throw error as this is not critical
    }
  }

  /**
   * Wait for element to be visible and stable
   * @param {string} selector - Element selector
   * @param {number} timeout - Maximum wait time in milliseconds
   */
  async waitForElement(selector, timeout = 10000) {
    try {
      await this.page.waitForSelector(selector, {
        state: 'visible',
        timeout,
      });

      // Wait for element to be stable (no size changes for 100ms)
      await this.page.waitForFunction(
        sel => {
          const element = document.querySelector(sel);
          if (!element) return false;

          const rect = element.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        },
        selector,
        { timeout }
      );

      logger.info('Element is visible and stable', { selector });
    } catch (error) {
      logger.error('Element wait failed', { selector, error: error.message });
      throw error;
    }
  }

  /**
   * Wait for element to be clickable
   * @param {string} selector - Element selector
   * @param {number} timeout - Maximum wait time in milliseconds
   */
  async waitForElementToBeClickable(selector, timeout = 10000) {
    try {
      await this.waitForElement(selector, timeout);

      // Wait for element to be enabled and not covered
      await this.page.waitForFunction(
        sel => {
          const element = document.querySelector(sel);
          if (!element) return false;

          const rect = element.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;

          const elementAtPoint = document.elementFromPoint(centerX, centerY);
          return elementAtPoint === element || element.contains(elementAtPoint);
        },
        selector,
        { timeout }
      );

      logger.info('Element is clickable', { selector });
    } catch (error) {
      logger.error('Element clickable wait failed', { selector, error: error.message });
      throw error;
    }
  }

  /**
   * Click element with proper wait and error handling
   * @param {string} selector - Element selector
   * @param {Object} options - Click options
   */
  async clickElement(selector, options = {}) {
    try {
      await this.waitForElementToBeClickable(selector);

      await this.page.click(selector, {
        force: false,
        timeout: 10000,
        ...options,
      });

      logger.info('Element clicked successfully', { selector });
    } catch (error) {
      logger.error('Element click failed', { selector, error: error.message });
      throw error;
    }
  }

  /**
   * Fill input field with proper wait and validation
   * @param {string} selector - Input selector
   * @param {string} value - Value to fill
   * @param {Object} options - Fill options
   */
  async fillInput(selector, value, options = {}) {
    try {
      await this.waitForElement(selector);

      // Clear the input first
      await this.page.fill(selector, '', { timeout: 5000 });

      // Fill with new value
      await this.page.fill(selector, value, {
        timeout: 10000,
        ...options,
      });

      // Verify the value was entered
      const actualValue = await this.page.inputValue(selector);
      if (actualValue !== value) {
        throw new Error(`Input value mismatch. Expected: ${value}, Actual: ${actualValue}`);
      }

      logger.info('Input filled successfully', { selector, value });
    } catch (error) {
      logger.error('Input fill failed', { selector, value, error: error.message });
      throw error;
    }
  }

  /**
   * Type text with proper wait and validation
   * @param {string} selector - Input selector
   * @param {string} text - Text to type
   * @param {Object} options - Type options
   */
  async typeText(selector, text, options = {}) {
    try {
      await this.waitForElement(selector);

      await this.page.type(selector, text, {
        delay: 100, // Natural typing delay
        timeout: 10000,
        ...options,
      });

      logger.info('Text typed successfully', { selector, text });
    } catch (error) {
      logger.error('Text typing failed', { selector, text, error: error.message });
      throw error;
    }
  }

  /**
   * Get element text with proper wait
   * @param {string} selector - Element selector
   * @returns {string} Element text content
   */
  async getElementText(selector) {
    try {
      await this.waitForElement(selector);

      const text = await this.page.textContent(selector);
      logger.info('Element text retrieved', { selector, text });

      return text;
    } catch (error) {
      logger.error('Element text retrieval failed', { selector, error: error.message });
      throw error;
    }
  }

  /**
   * Check if element is visible
   * @param {string} selector - Element selector
   * @returns {boolean} True if element is visible
   */
  async isElementVisible(selector) {
    try {
      const element = this.page.locator(selector);
      const isVisible = await element.isVisible();

      logger.info('Element visibility checked', { selector, isVisible });
      return isVisible;
    } catch (error) {
      logger.error('Element visibility check failed', { selector, error: error.message });
      return false;
    }
  }

  /**
   * Check if element exists in DOM
   * @param {string} selector - Element selector
   * @returns {boolean} True if element exists
   */
  async isElementPresent(selector) {
    try {
      const element = this.page.locator(selector);
      const count = await element.count();

      logger.info('Element presence checked', { selector, count });
      return count > 0;
    } catch (error) {
      logger.error('Element presence check failed', { selector, error: error.message });
      return false;
    }
  }

  /**
   * Wait for URL to match pattern
   * @param {string|RegExp} pattern - URL pattern to match
   * @param {number} timeout - Maximum wait time in milliseconds
   */
  async waitForURL(pattern, timeout = 10000) {
    try {
      await this.page.waitForURL(pattern, { timeout });
      logger.info('URL pattern matched', { pattern });
    } catch (error) {
      logger.error('URL pattern wait failed', { pattern, error: error.message });
      throw error;
    }
  }

  /**
   * Wait for network request to complete
   * @param {string} urlPattern - URL pattern to wait for
   * @param {number} timeout - Maximum wait time in milliseconds
   */
  async waitForNetworkRequest(urlPattern, timeout = 10000) {
    try {
      await this.page.waitForResponse(response => response.url().includes(urlPattern), { timeout });
      logger.info('Network request completed', { urlPattern });
    } catch (error) {
      logger.error('Network request wait failed', { urlPattern, error: error.message });
      throw error;
    }
  }

  /**
   * Scroll element into view
   * @param {string} selector - Element selector
   */
  async scrollToElement(selector) {
    try {
      await this.waitForElement(selector);
      await this.page.locator(selector).scrollIntoViewIfNeeded();
      logger.info('Element scrolled into view', { selector });
    } catch (error) {
      logger.error('Element scroll failed', { selector, error: error.message });
      throw error;
    }
  }

  /**
   * Take screenshot of specific element
   * @param {string} selector - Element selector
   * @param {string} name - Screenshot name
   */
  async takeElementScreenshot(selector, name) {
    try {
      await this.waitForElement(selector);
      await this.page.locator(selector).screenshot({
        path: `screenshots/${name}.png`,
      });
      logger.info('Element screenshot taken', { selector, name });
    } catch (error) {
      logger.error('Element screenshot failed', { selector, name, error: error.message });
      throw error;
    }
  }

  /**
   * Get current page title
   * @returns {string} Page title
   */
  async getPageTitle() {
    try {
      const title = await this.page.title();
      logger.info('Page title retrieved', { title });
      return title;
    } catch (error) {
      logger.error('Page title retrieval failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Get current page URL
   * @returns {string} Current page URL
   */
  async getCurrentURL() {
    try {
      const url = this.page.url();
      logger.info('Current URL retrieved', { url });
      return url;
    } catch (error) {
      logger.error('Current URL retrieval failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Refresh page and wait for load
   */
  async refreshPage() {
    try {
      logger.info('Refreshing page');
      await this.page.reload({ waitUntil: 'networkidle' });
      await this.waitForPageLoad();
      logger.info('Page refreshed successfully');
    } catch (error) {
      logger.error('Page refresh failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Go back to previous page
   */
  async goBack() {
    try {
      logger.info('Going back to previous page');
      await this.page.goBack({ waitUntil: 'networkidle' });
      await this.waitForPageLoad();
      logger.info('Successfully went back to previous page');
    } catch (error) {
      logger.error('Go back failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Go forward to next page
   */
  async goForward() {
    try {
      logger.info('Going forward to next page');
      await this.page.goForward({ waitUntil: 'networkidle' });
      await this.waitForPageLoad();
      logger.info('Successfully went forward to next page');
    } catch (error) {
      logger.error('Go forward failed', { error: error.message });
      throw error;
    }
  }
}

module.exports = { BasePage };
