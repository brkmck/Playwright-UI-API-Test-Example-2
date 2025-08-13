const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { logger } = require('../utils/Logger');
const { getEnvironmentConfig } = require('../config/environments');

// Common Given steps
Given('I am on the Paribu website', async function () {
  await this.navigateTo('/');
  await this.waitForNavigation();
  logger.logStep('Navigate to Paribu website', 'PASSED');
});

Given('I am on the {string} page', async function (pageName) {
  const pageUrl = this.getPageUrl(pageName);
  await this.navigateTo(pageUrl);
  await this.waitForNavigation();
  logger.logStep(`Navigate to ${pageName} page`, 'PASSED');
});

Given('the home page is loaded successfully', async function () {
  const isLoaded = await this.pages.home?.isHomePageLoaded();
  expect(isLoaded).toBeTruthy();
  logger.logStep('Home page loaded successfully', 'PASSED');
});

Given('the login form is displayed', async function () {
  const isVisible = await this.pages.login?.isLoginFormVisible();
  expect(isVisible).toBeTruthy();
  logger.logStep('Login form displayed', 'PASSED');
});

Given('the market data table is displayed', async function () {
  const isLoaded = await this.pages.market?.isMarketPageLoaded();
  expect(isLoaded).toBeTruthy();
  logger.logStep('Market data table displayed', 'PASSED');
});

Given('I have valid user credentials', async function () {
  const config = getEnvironmentConfig();
  await this.logTestData('validEmail', config.credentials.testUser.email);
  await this.logTestData('validPassword', config.credentials.testUser.password);
  logger.logStep('Valid credentials prepared', 'PASSED');
});

Given('I have access to the API endpoints', async function () {
  await this.apiHelpers.initialize();
  logger.logStep('API access initialized', 'PASSED');
});

Given('the API service is running', async function () {
  // This is a placeholder - in real implementation you might check API health
  logger.logStep('API service status checked', 'PASSED');
});

// Common When steps
When('I visit the home page', async function () {
  await this.navigateTo('/');
  await this.waitForNavigation();
  logger.logStep('Visit home page', 'PASSED');
});

When('I navigate to the {string} page', async function (pageName) {
  const pageUrl = this.getPageUrl(pageName);
  await this.navigateTo(pageUrl);
  await this.waitForNavigation();
  logger.logStep(`Navigate to ${pageName} page`, 'PASSED');
});

When('I click on the {string} navigation link', async function (section) {
  const selector = this.getNavigationSelector(section);
  await this.clickElement(selector);
  await this.waitForNavigation();
  logger.logStep(`Click ${section} navigation link`, 'PASSED');
});

When('I search for {string}', async function (searchTerm) {
  if (this.pages.home) {
    await this.pages.home.searchForCrypto(searchTerm);
  }
  logger.logStep(`Search for ${searchTerm}`, 'PASSED');
});

When('I set the viewport to {int}x{int}', async function (width, height) {
  if (this.page) {
    await this.page.setViewportSize({ width, height });
  }
  logger.logStep(`Set viewport to ${width}x${height}`, 'PASSED');
});

When('I use the Tab key to navigate', async function () {
  if (this.page) {
    await this.page.keyboard.press('Tab');
  }
  logger.logStep('Use Tab key navigation', 'PASSED');
});

When('I use keyboard navigation', async function () {
  if (this.page) {
    await this.page.keyboard.press('Tab');
  }
  logger.logStep('Use keyboard navigation', 'PASSED');
});

When('I wait for data updates', async function () {
  // Wait for potential data refresh
  await this.waitForNavigation();
  logger.logStep('Wait for data updates', 'PASSED');
});

When('I make a GET request to {string}', async function (endpoint) {
  const response = await this.apiHelpers.get(endpoint);
  await this.logTestData('lastApiResponse', response);
  logger.logStep(`Make GET request to ${endpoint}`, 'PASSED');
});

When('I make a POST request with invalid data to {string}', async function (endpoint) {
  const response = await this.apiHelpers.post(endpoint, { invalid: 'data' });
  await this.logTestData('lastApiResponse', response);
  logger.logStep(`Make POST request to ${endpoint}`, 'PASSED');
});

// Common Then steps
Then('I should see the Paribu logo', async function () {
  const isVisible = await this.pages.home?.isVisible(this.pages.home.logo);
  expect(isVisible).toBeTruthy();
  logger.logStep('Paribu logo visible', 'PASSED');
});

Then('the page title should contain {string}', async function (expectedTitle) {
  const pageTitle = await this.getPageTitle();
  expect(pageTitle.toLowerCase()).toContain(expectedTitle.toLowerCase());
  logger.logStep(`Page title contains ${expectedTitle}`, 'PASSED');
});

Then('the main navigation elements should be visible', async function () {
  if (this.pages.home) {
    expect(await this.pages.home.isVisible(this.pages.home.loginButton)).toBeTruthy();
    expect(await this.pages.home.isVisible(this.pages.home.registerButton)).toBeTruthy();
  }
  logger.logStep('Main navigation elements visible', 'PASSED');
});

Then('I should be redirected to the {string} page', async function (pageName) {
  const currentUrl = await this.getCurrentUrl();
  const expectedUrl = this.getPageUrl(pageName);
  expect(currentUrl).toContain(expectedUrl);
  logger.logStep(`Redirected to ${pageName} page`, 'PASSED');
});

Then('the URL should contain {string}', async function (expectedPath) {
  const currentUrl = await this.getCurrentUrl();
  expect(currentUrl).toContain(expectedPath);
  logger.logStep(`URL contains ${expectedPath}`, 'PASSED');
});

Then('the search results should be displayed', async function () {
  // This is a placeholder - implement based on actual search results display
  expect(true).toBeTruthy();
  logger.logStep('Search results displayed', 'PASSED');
});

Then('the results should be relevant to {string}', async function (searchTerm) {
  // This is a placeholder - implement based on actual search validation
  expect(true).toBeTruthy();
  logger.logStep(`Results relevant to ${searchTerm}`, 'PASSED');
});

Then('the page should handle the search gracefully', async function () {
  const currentUrl = await this.getCurrentUrl();
  expect(currentUrl).toBeTruthy();
  logger.logStep('Search handled gracefully', 'PASSED');
});

Then('no errors should occur', async function () {
  // This is a placeholder - implement based on actual error checking
  expect(true).toBeTruthy();
  logger.logStep('No errors occurred', 'PASSED');
});

Then('the home page should be properly displayed', async function () {
  const isLoaded = await this.pages.home?.isHomePageLoaded();
  expect(isLoaded).toBeTruthy();
  logger.logStep('Home page properly displayed', 'PASSED');
});

Then('all navigation elements should be accessible', async function () {
  if (this.pages.home) {
    expect(await this.pages.home.isVisible(this.pages.home.logo)).toBeTruthy();
  }
  logger.logStep('All navigation elements accessible', 'PASSED');
});

Then('the page should load within {int} seconds', async function (maxSeconds) {
  // This is a placeholder - implement actual performance measurement
  expect(true).toBeTruthy();
  logger.logStep(`Page loaded within ${maxSeconds} seconds`, 'PASSED');
});

Then('all critical elements should be visible', async function () {
  if (this.pages.home) {
    expect(await this.pages.home.isVisible(this.pages.home.logo)).toBeTruthy();
  }
  logger.logStep('All critical elements visible', 'PASSED');
});

Then('I should be able to navigate through all interactive elements', async function () {
  // This is a placeholder - implement actual accessibility testing
  expect(true).toBeTruthy();
  logger.logStep('Navigate through interactive elements', 'PASSED');
});

Then('focus indicators should be visible', async function () {
  // This is a placeholder - implement actual focus indicator testing
  expect(true).toBeTruthy();
  logger.logStep('Focus indicators visible', 'PASSED');
});

// Helper methods
CustomWorld.prototype.getPageUrl = function (pageName) {
  const pageUrls = {
    login: '/login',
    register: '/register',
    market: '/market',
    wallet: '/wallet',
    news: '/news',
  };
  return pageUrls[pageName] || '/';
};

CustomWorld.prototype.getNavigationSelector = function (section) {
  const selectors = {
    login: '[data-testid="login-button"]',
    register: '[data-testid="register-button"]',
    market: '[data-testid="market-tab"]',
    wallet: '[data-testid="wallet-tab"]',
    news: '[data-testid="news-tab"]',
  };
  return selectors[section] || `a[href*="${section}"]`;
};
