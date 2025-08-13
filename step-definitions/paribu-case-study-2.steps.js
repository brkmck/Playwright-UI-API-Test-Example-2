const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { logger } = require('../utils/Logger');
const { ParibuHomePage } = require('../pages/ParibuHomePage');
const { ParibuLoginPage } = require('../pages/ParibuLoginPage');

Given('I navigate to Paribu home page', async function () {
  this.home = new ParibuHomePage(this.page);
  await this.home.navigateToHome();
  logger.logStep('Navigate to Paribu home page', 'PASSED');
});

Given('I close the cookie notice if it appears', async function () {
  await this.home.acceptCookies();
  logger.logStep('Close cookie notice if visible', 'PASSED');
});

When('I click the Login button in the header', async function () {
  await this.home.navigateToLoginFromMenu();
  this.login = new ParibuLoginPage(this.page);
  logger.logStep('Click Login button in header', 'PASSED');
});

When('I fill the login form with:', async function (dataTable) {
  const rows = dataTable.rowsHash();
  const countryCode = rows.country_code || '+90';
  const mobile = rows.mobile_number || '5551234567';
  const password = rows.password || 'WrongPass1';

  this.login = this.login || new ParibuLoginPage(this.page);
  await this.login.closeCookieNoticeIfPresent();
  await this.login.fillCountryCode(countryCode);
  await this.login.fillMobileNumber(mobile);
  await this.login.fillPassword(password);
  logger.logStep('Fill login form fields', 'PASSED');
});

When('I submit the login form', async function () {
  await this.login.clickLogin();
  logger.logStep('Submit login form', 'PASSED');
});

Then('I should see an error message for incorrect credentials', async function () {
  const msg = await this.login.getErrorMessage();
  expect(msg).toBeTruthy();
  logger.logStep('Verify error message shown', 'PASSED');
});

Then('the error message should contain {string} or {string}', async function (text1, text2) {
  const msg = await this.login.getErrorMessage();
  const lower = (msg || '').toLowerCase();
  const ok = lower.includes(text1.toLowerCase()) || lower.includes(text2.toLowerCase());
  expect(ok).toBeTruthy();
  logger.logStep(`Verify error message contains ${text1} or ${text2}`, 'PASSED');
});
