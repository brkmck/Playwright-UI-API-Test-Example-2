const { BasePage } = require('./BasePage');

class HomePage extends BasePage {
  constructor(page) {
    super(page);

    // Paribu.com specific selectors - easily maintainable
    this.selectors = {
      // Header and navigation
      header: '[data-testid="header"]',
      logo: '[data-testid="logo"]',
      navigation: '[data-testid="navigation"]',
      navigationItems: '[data-testid="nav-item"]',
      mobileMenuButton: '[data-testid="mobile-menu-button"]',
      mobileMenu: '[data-testid="mobile-menu"]',

      // Hero section
      heroSection: '[data-testid="hero-section"]',
      heroTitle: '[data-testid="hero-title"]',
      heroSubtitle: '[data-testid="hero-subtitle"]',
      heroButtons: '[data-testid="hero-button"]',

      // Main content sections
      mainContent: '[data-testid="main-content"]',
      featuresSection: '[data-testid="features-section"]',
      aboutSection: '[data-testid="about-section"]',
      contactSection: '[data-testid="contact-section"]',

      // Feature cards
      featureCards: '[data-testid="feature-card"]',
      featureTitles: '[data-testid="feature-title"]',
      featureDescriptions: '[data-testid="feature-description"]',

      // Call to action
      ctaSection: '[data-testid="cta-section"]',
      ctaButton: '[data-testid="cta-button"]',

      // Footer
      footer: '[data-testid="footer"]',
      footerLinks: '[data-testid="footer-link"]',
      socialLinks: '[data-testid="social-link"]',
      copyright: '[data-testid="copyright"]',

      // Search functionality
      searchInput: '[data-testid="search-input"]',
      searchButton: '[data-testid="search-button"]',
      searchResults: '[data-testid="search-results"]',

      // Language selector
      languageSelector: '[data-testid="language-selector"]',
      languageOptions: '[data-testid="language-option"]',

      // User actions
      loginButton: '[data-testid="login-button"]',
      registerButton: '[data-testid="register-button"]',
      userMenu: '[data-testid="user-menu"]',

      // Responsive elements
      mobileElements: '[data-testid="mobile-element"]',
      desktopElements: '[data-testid="desktop-element"]',

      // Loading states
      loadingSpinner: '[data-testid="loading"]',
      skeletonLoader: '[data-testid="skeleton"]',

      // Error states
      errorMessage: '[data-testid="error"]',
      warningMessage: '[data-testid="warning"]',
      successMessage: '[data-testid="success"]',
    };
  }

  /**
   * Navigate to home page and verify it loaded correctly
   */
  async goto() {
    await super.goto('/');
    await this.verifyPageLoaded();
  }

  /**
   * Verify that the home page has loaded correctly
   */
  async verifyPageLoaded() {
    // Wait for main content to be visible
    await this.waitForElement(this.selectors.mainContent);

    // Verify header is present
    await this.waitForElement(this.selectors.header);

    // Verify logo is visible
    await this.waitForElement(this.selectors.logo);

    // Verify navigation is present
    await this.waitForElement(this.selectors.navigation);

    // Verify hero section is visible
    await this.waitForElement(this.selectors.heroSection);

    // Verify page title contains "Paribu"
    const pageTitle = await this.getPageTitle();
    if (!pageTitle.toLowerCase().includes('paribu')) {
      throw new Error(`Page title does not contain "Paribu": ${pageTitle}`);
    }

    // Verify current URL is correct
    const currentURL = await this.getCurrentURL();
    if (!currentURL.includes('paribu.com')) {
      throw new Error(`Current URL is not paribu.com: ${currentURL}`);
    }
  }

  /**
   * Check if the page is fully loaded and functional
   */
  async isPageLoaded() {
    try {
      await this.verifyPageLoaded();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get navigation items
   */
  async getNavigationItems() {
    await this.waitForElement(this.selectors.navigationItems);
    const navItems = this.page.locator(this.selectors.navigationItems);
    const count = await navItems.count();

    const items = [];
    for (let i = 0; i < count; i++) {
      const text = await navItems.nth(i).textContent();
      items.push(text.trim());
    }

    return items;
  }

  /**
   * Click on navigation item by text
   */
  async clickNavigationItem(navItem) {
    const navElement = this.page
      .locator(this.selectors.navigationItems)
      .filter({ hasText: navItem });

    if ((await navElement.count()) > 0) {
      await this.clickElement(navElement.first());
      await this.waitForPageLoad();
    } else {
      throw new Error(`Navigation item "${navItem}" not found`);
    }
  }

  /**
   * Check if navigation item is visible
   */
  async isNavigationItemVisible(navItem) {
    const navElement = this.page
      .locator(this.selectors.navigationItems)
      .filter({ hasText: navItem });
    return await navElement.isVisible();
  }

  /**
   * Get hero section content
   */
  async getHeroContent() {
    await this.waitForElement(this.selectors.heroSection);

    const title = await this.getElementText(this.selectors.heroTitle);
    const subtitle = await this.getElementText(this.selectors.heroSubtitle);

    return { title, subtitle };
  }

  /**
   * Click hero button by index
   */
  async clickHeroButton(index = 0) {
    const heroButtons = this.page.locator(this.selectors.heroButtons);

    if ((await heroButtons.count()) > index) {
      await this.clickElement(heroButtons.nth(index));
      await this.waitForPageLoad();
    } else {
      throw new Error(`Hero button at index ${index} not found`);
    }
  }

  /**
   * Get feature cards information
   */
  async getFeatureCards() {
    await this.waitForElement(this.selectors.featureCards);

    const featureCards = this.page.locator(this.selectors.featureCards);
    const count = await featureCards.count();

    const features = [];
    for (let i = 0; i < count; i++) {
      const title = await featureCards.nth(i).locator(this.selectors.featureTitles).textContent();
      const description = await featureCards
        .nth(i)
        .locator(this.selectors.featureDescriptions)
        .textContent();

      features.push({
        title: title?.trim() || '',
        description: description?.trim() || '',
      });
    }

    return features;
  }

  /**
   * Click on feature card by index
   */
  async clickFeatureCard(index) {
    const featureCards = this.page.locator(this.selectors.featureCards);

    if ((await featureCards.count()) > index) {
      await this.clickElement(featureCards.nth(index));
      await this.waitForPageLoad();
    } else {
      throw new Error(`Feature card at index ${index} not found`);
    }
  }

  /**
   * Search for content
   */
  async searchContent(query) {
    await this.waitForElement(this.selectors.searchInput);

    await this.fillInput(this.selectors.searchInput, query);
    await this.clickElement(this.selectors.searchButton);

    // Wait for search results if any
    if (await this.isElementPresent(this.selectors.searchResults)) {
      await this.waitForElement(this.selectors.searchResults);
    }
  }

  /**
   * Get search results
   */
  async getSearchResults() {
    if (await this.isElementPresent(this.selectors.searchResults)) {
      const results = this.page.locator(this.selectors.searchResults);
      const count = await results.count();

      const searchResults = [];
      for (let i = 0; i < count; i++) {
        const text = await results.nth(i).textContent();
        searchResults.push(text?.trim() || '');
      }

      return searchResults;
    }

    return [];
  }

  /**
   * Change language
   */
  async changeLanguage(language) {
    await this.waitForElement(this.selectors.languageSelector);

    await this.clickElement(this.selectors.languageSelector);

    const languageOption = this.page
      .locator(this.selectors.languageOptions)
      .filter({ hasText: language });

    if ((await languageOption.count()) > 0) {
      await this.clickElement(languageOption.first());
      await this.waitForPageLoad();
    } else {
      throw new Error(`Language option "${language}" not found`);
    }
  }

  /**
   * Get current language
   */
  async getCurrentLanguage() {
    await this.waitForElement(this.selectors.languageSelector);

    const selectedLanguage = this.page.locator(this.selectors.languageSelector);
    const text = await selectedLanguage.textContent();

    return text?.trim() || '';
  }

  /**
   * Click login button
   */
  async clickLoginButton() {
    await this.clickElement(this.selectors.loginButton);
    await this.waitForPageLoad();
  }

  /**
   * Click register button
   */
  async clickRegisterButton() {
    await this.clickElement(this.selectors.registerButton);
    await this.waitForPageLoad();
  }

  /**
   * Check if user is logged in
   */
  async isUserLoggedIn() {
    return await this.isElementPresent(this.selectors.userMenu);
  }

  /**
   * Open mobile menu
   */
  async openMobileMenu() {
    if (await this.isElementPresent(this.selectors.mobileMenuButton)) {
      await this.clickElement(this.selectors.mobileMenuButton);
      await this.waitForElement(this.selectors.mobileMenu);
    }
  }

  /**
   * Close mobile menu
   */
  async closeMobileMenu() {
    if (await this.isElementPresent(this.selectors.mobileMenuButton)) {
      await this.clickElement(this.selectors.mobileMenuButton);
      await this.page.locator(this.selectors.mobileMenu).waitFor({ state: 'hidden' });
    }
  }

  /**
   * Check if mobile menu is open
   */
  async isMobileMenuOpen() {
    if (await this.isElementPresent(this.selectors.mobileMenu)) {
      return await this.isElementVisible(this.selectors.mobileMenu);
    }
    return false;
  }

  /**
   * Scroll to specific section
   */
  async scrollToSection(sectionName) {
    let selector;

    switch (sectionName.toLowerCase()) {
      case 'features':
        selector = this.selectors.featuresSection;
        break;
      case 'about':
        selector = this.selectors.aboutSection;
        break;
      case 'contact':
        selector = this.selectors.contactSection;
        break;
      case 'cta':
        selector = this.selectors.ctaSection;
        break;
      default:
        throw new Error(`Section "${sectionName}" not found`);
    }

    await this.scrollToElement(selector);
  }

  /**
   * Check if section is visible
   */
  async isSectionVisible(sectionName) {
    let selector;

    switch (sectionName.toLowerCase()) {
      case 'features':
        selector = this.selectors.featuresSection;
        break;
      case 'about':
        selector = this.selectors.aboutSection;
        break;
      case 'contact':
        selector = this.selectors.contactSection;
        break;
      case 'cta':
        selector = this.selectors.ctaSection;
        break;
      default:
        return false;
    }

    return await this.isElementVisible(selector);
  }

  /**
   * Click call to action button
   */
  async clickCTAButton() {
    await this.clickElement(this.selectors.ctaButton);
    await this.waitForPageLoad();
  }

  /**
   * Get footer links
   */
  async getFooterLinks() {
    await this.waitForElement(this.selectors.footer);

    const footerLinks = this.page.locator(this.selectors.footerLinks);
    const count = await footerLinks.count();

    const links = [];
    for (let i = 0; i < count; i++) {
      const text = await footerLinks.nth(i).textContent();
      const href = await footerLinks.nth(i).getAttribute('href');

      links.push({
        text: text?.trim() || '',
        href: href || '',
      });
    }

    return links;
  }

  /**
   * Click footer link by text
   */
  async clickFooterLink(linkText) {
    const footerLink = this.page.locator(this.selectors.footerLinks).filter({ hasText: linkText });

    if ((await footerLink.count()) > 0) {
      await this.clickElement(footerLink.first());
      await this.waitForPageLoad();
    } else {
      throw new Error(`Footer link "${linkText}" not found`);
    }
  }

  /**
   * Get social media links
   */
  async getSocialLinks() {
    if (await this.isElementPresent(this.selectors.socialLinks)) {
      const socialLinks = this.page.locator(this.selectors.socialLinks);
      const count = await socialLinks.count();

      const links = [];
      for (let i = 0; i < count; i++) {
        const text = await socialLinks.nth(i).textContent();
        const href = await socialLinks.nth(i).getAttribute('href');

        links.push({
          text: text?.trim() || '',
          href: href || '',
        });
      }

      return links;
    }

    return [];
  }

  /**
   * Get copyright information
   */
  async getCopyrightInfo() {
    if (await this.isElementPresent(this.selectors.copyright)) {
      return await this.getElementText(this.selectors.copyright);
    }

    return '';
  }

  /**
   * Check if page is responsive (mobile elements are present on mobile viewport)
   */
  async isPageResponsive() {
    const viewport = this.page.viewportSize();

    if (viewport && viewport.width < 768) {
      // Mobile viewport
      return await this.isElementPresent(this.selectors.mobileElements);
    } else {
      // Desktop viewport
      return await this.isElementPresent(this.selectors.desktopElements);
    }
  }

  /**
   * Take screenshot of specific section
   */
  async takeSectionScreenshot(sectionName) {
    let selector;

    switch (sectionName.toLowerCase()) {
      case 'hero':
        selector = this.selectors.heroSection;
        break;
      case 'features':
        selector = this.selectors.featuresSection;
        break;
      case 'about':
        selector = this.selectors.aboutSection;
        break;
      case 'contact':
        selector = this.selectors.contactSection;
        break;
      case 'footer':
        selector = this.selectors.footer;
        break;
      default:
        throw new Error(`Section "${sectionName}" not found`);
    }

    await this.takeElementScreenshot(selector, `home-${sectionName.toLowerCase()}`);
  }

  /**
   * Verify all main sections are present and visible
   */
  async verifyAllSections() {
    const sections = [
      { name: 'Header', selector: this.selectors.header },
      { name: 'Hero', selector: this.selectors.heroSection },
      { name: 'Features', selector: this.selectors.featuresSection },
      { name: 'About', selector: this.selectors.aboutSection },
      { name: 'Contact', selector: this.selectors.contactSection },
      { name: 'Footer', selector: this.selectors.footer },
    ];

    for (const section of sections) {
      if (!(await this.isElementVisible(section.selector))) {
        throw new Error(`Section "${section.name}" is not visible`);
      }
    }

    return true;
  }

  /**
   * Wait for any loading states to complete
   */
  async waitForContentToLoad() {
    await this.waitForLoadingToComplete();

    // Wait for feature cards to be visible
    if (await this.isElementPresent(this.selectors.featureCards)) {
      await this.waitForElement(this.selectors.featureCards);
    }

    // Wait for about section content
    if (await this.isElementPresent(this.selectors.aboutSection)) {
      await this.waitForElement(this.selectors.aboutSection);
    }
  }
}

module.exports = { HomePage };
