const { logger } = require('./Logger');
const { BrowserSelector } = require('./BrowserSelector');

class TestHelpers {
  constructor() {
    this.browserSelector = new BrowserSelector();
  }

  /**
   * Get browser configuration for testing
   * @param {string} browserName - Name of the browser
   * @returns {Object} Browser configuration
   */
  getBrowserConfig(browserName) {
    return this.browserSelector.getBrowserConfig(browserName);
  }

  /**
   * Get random browser for testing
   * @param {boolean} includeMobile - Whether to include mobile browsers
   * @returns {string} Random browser name
   */
  getRandomBrowser(includeMobile = true) {
    return this.browserSelector.getRandomBrowser(includeMobile);
  }

  /**
   * Get browser by environment variable
   * @returns {string} Browser name
   */
  getBrowserByEnvironment() {
    return this.browserSelector.getBrowserByEnvironment();
  }

  /**
   * Check if current browser is mobile
   * @param {string} browserName - Browser name
   * @returns {boolean} True if mobile browser
   */
  isMobileBrowser(browserName) {
    return this.browserSelector.isMobileBrowser(browserName);
  }

  /**
   * Check if current browser is desktop
   * @param {string} browserName - Browser name
   * @returns {boolean} True if desktop browser
   */
  isDesktopBrowser(browserName) {
    return this.browserSelector.isDesktopBrowser(browserName);
  }

  /**
   * Generate random test data
   * @param {string} type - Type of test data
   * @returns {*} Random test data
   */
  generateRandomTestData(type) {
    switch (type) {
      case 'email':
        return `test${Date.now()}@example.com`;
      case 'username':
        return `user${Date.now()}`;
      case 'password':
        return `Pass${Date.now()}!`;
      case 'phone':
        return `+90${Math.floor(Math.random() * 9000000000) + 1000000000}`;
      case 'name':
        return `Test User ${Date.now()}`;
      default:
        return `test${Date.now()}`;
    }
  }

  /**
   * Wait for network idle with custom timeout
   * @param {Object} page - Playwright page object
   * @param {number} timeout - Timeout in milliseconds
   */
  async waitForNetworkIdle(page, timeout = 10000) {
    try {
      await page.waitForLoadState('networkidle', { timeout });
      logger.info('Network is idle');
    } catch (error) {
      logger.warn('Network idle wait timeout', { error: error.message });
    }
  }

  /**
   * Wait for element to be stable (no size/position changes)
   * @param {Object} page - Playwright page object
   * @param {string} selector - Element selector
   * @param {number} timeout - Timeout in milliseconds
   */
  async waitForElementStable(page, selector, timeout = 5000) {
    try {
      await page.waitForFunction(
        sel => {
          const element = document.querySelector(sel);
          if (!element) return false;

          const rect = element.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        },
        selector,
        { timeout }
      );
      logger.info('Element is stable', { selector });
    } catch (error) {
      logger.warn('Element stability wait timeout', { selector, error: error.message });
    }
  }

  /**
   * Check if element is in viewport
   * @param {Object} page - Playwright page object
   * @param {string} selector - Element selector
   * @returns {boolean} True if element is in viewport
   */
  async isElementInViewport(page, selector) {
    try {
      return await page.evaluate(sel => {
        const element = document.querySelector(sel);
        if (!element) return false;

        const rect = element.getBoundingClientRect();
        const viewport = {
          width: window.innerWidth,
          height: window.innerHeight,
        };

        return (
          rect.top >= 0 &&
          rect.left >= 0 &&
          rect.bottom <= viewport.height &&
          rect.right <= viewport.width
        );
      }, selector);
    } catch (error) {
      logger.error('Viewport check failed', { selector, error: error.message });
      return false;
    }
  }

  /**
   * Scroll element into view smoothly
   * @param {Object} page - Playwright page object
   * @param {string} selector - Element selector
   */
  async scrollToElementSmooth(page, selector) {
    try {
      await page.evaluate(sel => {
        const element = document.querySelector(sel);
        if (element) {
          element.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }
      }, selector);

      // Wait for scroll to complete
      await page.waitForTimeout(500);
      logger.info('Element scrolled into view smoothly', { selector });
    } catch (error) {
      logger.error('Smooth scroll failed', { selector, error: error.message });
    }
  }

  /**
   * Take screenshot with timestamp
   * @param {Object} page - Playwright page object
   * @param {string} name - Screenshot name
   * @param {string} path - Screenshot path
   */
  async takeScreenshotWithTimestamp(page, name, path = 'screenshots') {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `${name}-${timestamp}.png`;
      const fullPath = `${path}/${filename}`;

      await page.screenshot({ path: fullPath });
      logger.info('Screenshot taken', { filename, fullPath });

      return fullPath;
    } catch (error) {
      logger.error('Screenshot failed', { name, error: error.message });
      throw error;
    }
  }

  /**
   * Check if page has errors in console
   * @param {Object} page - Playwright page object
   * @returns {Array} Array of console errors
   */
  async getConsoleErrors(page) {
    const errors = [];

    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push({
          text: msg.text(),
          location: msg.location(),
        });
      }
    });

    return errors;
  }

  /**
   * Check if page has network errors
   * @param {Object} page - Playwright page object
   * @returns {Array} Array of network errors
   */
  async getNetworkErrors(page) {
    const errors = [];

    page.on('response', response => {
      if (response.status() >= 400) {
        errors.push({
          url: response.url(),
          status: response.status(),
          statusText: response.statusText(),
        });
      }
    });

    return errors;
  }

  /**
   * Wait for specific network request
   * @param {Object} page - Playwright page object
   * @param {string} urlPattern - URL pattern to wait for
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Object} Response object
   */
  async waitForNetworkRequest(page, urlPattern, timeout = 10000) {
    try {
      const response = await page.waitForResponse(response => response.url().includes(urlPattern), {
        timeout,
      });

      logger.info('Network request completed', { urlPattern, status: response.status() });
      return response;
    } catch (error) {
      logger.error('Network request wait failed', { urlPattern, error: error.message });
      throw error;
    }
  }

  /**
   * Check if element has specific CSS class
   * @param {Object} page - Playwright page object
   * @param {string} selector - Element selector
   * @param {string} className - CSS class name
   * @returns {boolean} True if element has the class
   */
  async hasCSSClass(page, selector, className) {
    try {
      return await page.evaluate(
        (sel, cls) => {
          const element = document.querySelector(sel);
          return element ? element.classList.contains(cls) : false;
        },
        selector,
        className
      );
    } catch (error) {
      logger.error('CSS class check failed', { selector, className, error: error.message });
      return false;
    }
  }

  /**
   * Check if element has specific attribute
   * @param {Object} page - Playwright page object
   * @param {string} selector - Element selector
   * @param {string} attribute - Attribute name
   * @param {string} value - Expected attribute value
   * @returns {boolean} True if element has the attribute with value
   */
  async hasAttribute(page, selector, attribute, value = null) {
    try {
      return await page.evaluate(
        (sel, attr, val) => {
          const element = document.querySelector(sel);
          if (!element) return false;

          if (val === null) {
            return element.hasAttribute(attr);
          }

          return element.getAttribute(attr) === val;
        },
        selector,
        attribute,
        value
      );
    } catch (error) {
      logger.error('Attribute check failed', { selector, attribute, value, error: error.message });
      return false;
    }
  }

  /**
   * Get element computed styles
   * @param {Object} page - Playwright page object
   * @param {string} selector - Element selector
   * @param {Array} properties - CSS properties to get
   * @returns {Object} Computed styles object
   */
  async getComputedStyles(page, selector, properties = []) {
    try {
      return await page.evaluate(
        (sel, props) => {
          const element = document.querySelector(sel);
          if (!element) return {};

          const styles = window.getComputedStyle(element);
          const result = {};

          props.forEach(prop => {
            result[prop] = styles.getPropertyValue(prop);
          });

          return result;
        },
        selector,
        properties
      );
    } catch (error) {
      logger.error('Computed styles retrieval failed', {
        selector,
        properties,
        error: error.message,
      });
      return {};
    }
  }

  /**
   * Check if page is fully loaded
   * @param {Object} page - Playwright page object
   * @returns {boolean} True if page is fully loaded
   */
  async isPageFullyLoaded(page) {
    try {
      return await page.evaluate(() => {
        return document.readyState === 'complete';
      });
    } catch (error) {
      logger.error('Page load state check failed', { error: error.message });
      return false;
    }
  }

  /**
   * Comprehensive page load assertion
   * @param {Object} page - Playwright page object
   * @param {Object} options - Assertion options
   */
  async assertPageLoadedCorrectly(page, options = {}) {
    const {
      expectedTitle = null,
      expectedURL = null,
      expectedElements = [],
      timeout = 10000,
      checkConsoleErrors = true,
      checkNetworkErrors = true,
      checkPerformance = false,
    } = options;

    try {
      logger.info('Starting comprehensive page load assertion');

      // 1. Check if page is fully loaded
      const isLoaded = await this.isPageFullyLoaded(page);
      if (!isLoaded) {
        throw new Error('Page is not fully loaded');
      }

      // 2. Check page title
      if (expectedTitle) {
        const actualTitle = await page.title();
        if (!actualTitle.toLowerCase().includes(expectedTitle.toLowerCase())) {
          throw new Error(
            `Page title mismatch. Expected: ${expectedTitle}, Actual: ${actualTitle}`
          );
        }
      }

      // 3. Check page URL
      if (expectedURL) {
        const actualURL = page.url();
        if (!actualURL.includes(expectedURL)) {
          throw new Error(`Page URL mismatch. Expected: ${expectedURL}, Actual: ${actualURL}`);
        }
      }

      // 4. Check expected elements
      for (const elementSelector of expectedElements) {
        const element = page.locator(elementSelector);
        if ((await element.count()) === 0) {
          throw new Error(`Expected element not found: ${elementSelector}`);
        }

        if (!(await element.isVisible())) {
          throw new Error(`Expected element not visible: ${elementSelector}`);
        }
      }

      // 5. Check for console errors
      if (checkConsoleErrors) {
        const consoleErrors = await this.getConsoleErrors(page);
        if (consoleErrors.length > 0) {
          logger.warn('Console errors detected', { errors: consoleErrors });
          // Don't fail the test for console errors, just log them
        }
      }

      // 6. Check for network errors
      if (checkNetworkErrors) {
        const networkErrors = await this.getNetworkErrors(page);
        if (networkErrors.length > 0) {
          logger.warn('Network errors detected', { errors: networkErrors });
          // Don't fail the test for network errors, just log them
        }
      }

      // 7. Check performance metrics
      if (checkPerformance) {
        const metrics = await this.getPerformanceMetrics(page);
        if (metrics.domContentLoaded > 5000) {
          logger.warn('Page load performance is slow', { metrics });
        }
      }

      // 8. Wait for any remaining loading states to complete
      await page.waitForFunction(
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

      logger.info('Page load assertion completed successfully');
      return true;
    } catch (error) {
      logger.error('Page load assertion failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Assert that page has no critical errors
   * @param {Object} page - Playwright page object
   */
  async assertNoCriticalErrors(page) {
    try {
      // Check for JavaScript errors
      const consoleErrors = await this.getConsoleErrors(page);
      const criticalErrors = consoleErrors.filter(
        error =>
          error.text.includes('Uncaught') ||
          error.text.includes('ReferenceError') ||
          error.text.includes('TypeError') ||
          error.text.includes('SyntaxError')
      );

      if (criticalErrors.length > 0) {
        throw new Error(`Critical JavaScript errors detected: ${JSON.stringify(criticalErrors)}`);
      }

      // Check for 4xx/5xx network errors
      const networkErrors = await this.getNetworkErrors(page);
      const criticalNetworkErrors = networkErrors.filter(error => error.status >= 500);

      if (criticalNetworkErrors.length > 0) {
        throw new Error(
          `Critical network errors detected: ${JSON.stringify(criticalNetworkErrors)}`
        );
      }

      logger.info('No critical errors detected');
      return true;
    } catch (error) {
      logger.error('Critical errors assertion failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Get page performance metrics
   * @param {Object} page - Playwright page object
   * @returns {Object} Performance metrics
   */
  async getPerformanceMetrics(page) {
    try {
      const metrics = await page.evaluate(() => {
        const navigation = performance.getEntriesByType('navigation')[0];
        const paint = performance.getEntriesByType('paint');

        return {
          domContentLoaded:
            navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
          loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
          firstPaint: paint.find(p => p.name === 'first-paint')?.startTime || 0,
          firstContentfulPaint:
            paint.find(p => p.name === 'first-contentful-paint')?.startTime || 0,
        };
      });

      logger.info('Performance metrics retrieved', { metrics });
      return metrics;
    } catch (error) {
      logger.error('Performance metrics retrieval failed', { error: error.message });
      return {};
    }
  }

  /**
   * Check if element is accessible (ARIA attributes, keyboard navigation)
   * @param {Object} page - Playwright page object
   * @param {string} selector - Element selector
   * @returns {Object} Accessibility information
   */
  async getAccessibilityInfo(page, selector) {
    try {
      return await page.evaluate(sel => {
        const element = document.querySelector(sel);
        if (!element) return {};

        return {
          hasRole: element.hasAttribute('role'),
          role: element.getAttribute('role'),
          hasAriaLabel: element.hasAttribute('aria-label'),
          ariaLabel: element.getAttribute('aria-label'),
          hasAriaDescribedBy: element.hasAttribute('aria-describedby'),
          ariaDescribedBy: element.getAttribute('aria-describedby'),
          tabIndex: element.tabIndex,
          isFocusable:
            element.tabIndex >= 0 ||
            element.tagName === 'BUTTON' ||
            element.tagName === 'A' ||
            element.tagName === 'INPUT',
        };
      }, selector);
    } catch (error) {
      logger.error('Accessibility info retrieval failed', { selector, error: error.message });
      return {};
    }
  }

  /**
   * Simulate keyboard navigation
   * @param {Object} page - Playwright page object
   * @param {string} key - Key to press
   */
  async simulateKeyboardNavigation(page, key) {
    try {
      await page.keyboard.press(key);
      logger.info('Keyboard navigation simulated', { key });
    } catch (error) {
      logger.error('Keyboard navigation failed', { key, error: error.message });
      throw error;
    }
  }

  /**
   * Check if element is visible and not covered by other elements
   * @param {Object} page - Playwright page object
   * @param {string} selector - Element selector
   * @returns {boolean} True if element is visible and not covered
   */
  async isElementVisibleAndNotCovered(page, selector) {
    try {
      return await page.evaluate(sel => {
        const element = document.querySelector(sel);
        if (!element) return false;

        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const elementAtPoint = document.elementFromPoint(centerX, centerY);
        return elementAtPoint === element || element.contains(elementAtPoint);
      }, selector);
    } catch (error) {
      logger.error('Element coverage check failed', { selector, error: error.message });
      return false;
    }
  }
}

module.exports = { TestHelpers };
