const { BasePage } = require('./BasePage');

class ParibuHomePage extends BasePage {
  constructor(page) {
    super(page);

    // Initialize locators for Paribu home page
    this.selectors = {
      // Cookie notice
      cookieNotice:
        '[data-testid="cookie-notice"], .cookie-notice, .cookie-banner, [class*="cookie"]',
      cookieAcceptButton:
        '[data-testid="cookie-accept"], .cookie-accept, .accept-cookies, button:has-text("Accept"), button:has-text("Kabul Et")',
      cookieCloseButton:
        '[data-testid="cookie-close"], .cookie-close, .close-cookies, [class*="close"]',

      // Navigation
      navigationMenu: '[data-testid="navigation"], .navigation, nav, .nav',
      marketsLink:
        '[data-testid="markets-link"], .markets-link, a[href*="market"], a:has-text("Markets"), a:has-text("Piyasalar")',
      marketsButton:
        '[data-testid="markets-button"], .markets-button, button:has-text("Markets"), button:has-text("Piyasalar")',
      loginButton:
        '[data-testid="login-button"], .login-button, a[href*="login"], a:has-text("Login"), a:has-text("Giriş"), a:has-text("Giriş Yap"), button:has-text("Login"), button:has-text("Giriş Yap")',

      // Header elements
      header: '[data-testid="header"], .header, header',
      logo: '[data-testid="logo"], .logo, img[alt*="Paribu"], img[alt*="paribu"]',

      // Main content
      mainContent: '[data-testid="main-content"], .main-content, main, .content',
      heroSection: '[data-testid="hero"], .hero, .hero-section',

      // Loading states
      loadingSpinner: '[data-testid="loading"], .loading, .spinner, [class*="loading"]',

      // Error states
      errorMessage: '[data-testid="error"], .error, .error-message',
    };
  }

  /**
   * Navigate to Paribu home page
   */
  async navigateToHome() {
    await this.goto('/');
    await this.waitForPageLoad();
    logger.info('Successfully navigated to Paribu home page');
  }

  /**
   * Check if cookie notice is visible
   */
  async isCookieNoticeVisible() {
    try {
      const cookieNotice = this.page.locator(this.selectors.cookieNotice);
      return await cookieNotice.isVisible({ timeout: 5000 });
    } catch (error) {
      logger.info('Cookie notice not found or not visible');
      return false;
    }
  }

  /**
   * Close cookie notice by accepting cookies
   */
  async acceptCookies() {
    try {
      if (await this.isCookieNoticeVisible()) {
        logger.info('Cookie notice found, attempting to accept cookies');

        // Try different approaches to close cookie notice
        const acceptButton = this.page.locator(this.selectors.cookieAcceptButton);
        const closeButton = this.page.locator(this.selectors.cookieCloseButton);

        if (await acceptButton.isVisible({ timeout: 3000 })) {
          await acceptButton.click();
          logger.info('Cookies accepted via accept button');
        } else if (await closeButton.isVisible({ timeout: 3000 })) {
          await closeButton.click();
          logger.info('Cookie notice closed via close button');
        } else {
          // Try clicking on the cookie notice itself
          const cookieNotice = this.page.locator(this.selectors.cookieNotice);
          await cookieNotice.click();
          logger.info('Cookie notice clicked to close');
        }

        // Wait for cookie notice to disappear
        await this.page.waitForFunction(
          () => {
            const notice = document.querySelector(
              '[data-testid="cookie-notice"], .cookie-notice, .cookie-banner, [class*="cookie"]'
            );
            return !notice || !notice.offsetParent;
          },
          { timeout: 10000 }
        );

        logger.info('Cookie notice successfully closed');
        return true;
      } else {
        logger.info('No cookie notice found, proceeding');
        return true;
      }
    } catch (error) {
      logger.warn('Failed to close cookie notice, proceeding anyway', { error: error.message });
      return false;
    }
  }

  /**
   * Navigate to Markets page
   */
  async navigateToMarkets() {
    try {
      logger.info('Attempting to navigate to Markets page');

      // Try different navigation approaches
      const marketsLink = this.page.locator(this.selectors.marketsLink);
      const marketsButton = this.page.locator(this.selectors.marketsButton);

      if (await marketsLink.isVisible({ timeout: 5000 })) {
        await marketsLink.click();
        logger.info('Clicked on Markets link');
      } else if (await marketsButton.isVisible({ timeout: 5000 })) {
        await marketsButton.click();
        logger.info('Clicked on Markets button');
      } else {
        // Try direct navigation
        await this.goto('/markets');
        logger.info('Directly navigated to /markets');
      }

      // Wait for markets page to load
      await this.waitForPageLoad();
      logger.info('Successfully navigated to Markets page');
    } catch (error) {
      logger.error('Failed to navigate to Markets page', { error: error.message });
      throw error;
    }
  }

  /**
   * Click the Login button from the header/menu and wait for navigation
   */
  async navigateToLoginFromMenu() {
    try {
      logger.info('Attempting to navigate to Login page from header menu');

      // Ensure we are on home page and loaded
      await this.waitForPageLoad();

      const loginBtn = this.page.locator(this.selectors.loginButton);

      if (await loginBtn.isVisible({ timeout: 5000 })) {
        await loginBtn.click();
        logger.info('Clicked Login button in the header menu');
      } else {
        // Fallback: try direct navigation
        await this.goto('/login');
        logger.info('Login button not found, navigated directly to /login');
      }

      // Wait for login page to load
      await this.waitForPageLoad();
      logger.info('Successfully navigated to Login page');
    } catch (error) {
      logger.error('Failed to navigate to Login page from menu', { error: error.message });
      throw error;
    }
  }

  /**
   * Complete the home page setup for Case Study 1
   */
  async setupForCaseStudy1() {
    try {
      logger.info('Setting up Paribu home page for Case Study 1');

      // Navigate to home page
      await this.navigateToHome();

      // Handle cookie notice
      await this.acceptCookies();

      // Navigate to markets
      await this.navigateToMarkets();

      logger.info('Home page setup completed successfully for Case Study 1');
      return true;
    } catch (error) {
      logger.error('Home page setup failed for Case Study 1', { error: error.message });
      throw error;
    }
  }

  /**
   * Verify home page is loaded correctly
   */
  async verifyHomePageLoaded() {
    try {
      // Check if main content is visible
      const mainContent = this.page.locator(this.selectors.mainContent);
      const isMainContentVisible = await mainContent.isVisible();

      // Check if logo is visible
      const logo = this.page.locator(this.selectors.logo);
      const isLogoVisible = await logo.isVisible();

      // Check if navigation is visible
      const navigation = this.page.locator(this.selectors.navigationMenu);
      const isNavigationVisible = await navigation.isVisible();

      const isLoaded = isMainContentVisible && isLogoVisible && isNavigationVisible;

      logger.info('Home page verification completed', {
        mainContent: isMainContentVisible,
        logo: isLogoVisible,
        navigation: isNavigationVisible,
        overall: isLoaded,
      });

      return isLoaded;
    } catch (error) {
      logger.error('Home page verification failed', { error: error.message });
      return false;
    }
  }

  /**
   * Get current page title
   */
  async getPageTitle() {
    try {
      const title = await this.page.title();
      logger.info('Page title retrieved', { title });
      return title;
    } catch (error) {
      logger.error('Failed to get page title', { error: error.message });
      return '';
    }
  }

  /**
   * Check if page is on markets
   */
  async isOnMarketsPage() {
    try {
      const currentUrl = this.page.url();
      const isMarkets = currentUrl.includes('/markets') || currentUrl.includes('/market');

      logger.info('Markets page check completed', {
        currentUrl,
        isMarkets,
      });

      return isMarkets;
    } catch (error) {
      logger.error('Failed to check if on markets page', { error: error.message });
      return false;
    }
  }
}

module.exports = { ParibuHomePage };
