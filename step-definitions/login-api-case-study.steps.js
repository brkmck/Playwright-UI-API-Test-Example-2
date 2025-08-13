const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { logger } = require('../utils/Logger');
const { APIHelpers } = require('../utils/APIHelpers');

Given('I have valid user credentials from the Users endpoint', async function () {
  this.apiHelpers = this.apiHelpers || new APIHelpers();
  await this.apiHelpers.initialize();
  const users = await this.apiHelpers.getUserCredentials();
  expect(users.status).toBe(200);
  this.validUser = users.data.users[0];
  logger.logStep('Fetched valid user credentials', 'PASSED');
});

Given('I have invalid user credentials', async function () {
  this.invalidCredentials = { username: 'nonexistent_user', password: 'wrong_password' };
  logger.logStep('Prepared invalid user credentials', 'PASSED');
});

When('I attempt to login with the credentials', async function () {
  const res = await this.apiHelpers.loginUser({
    username: this.validUser.username,
    password: this.validUser.password,
  });
  this.loginResponse = res;
  await this.apiHelpers.setAuthHeader(res.data.token);
  logger.logStep('Attempt login with valid credentials', 'PASSED');
});

When('I attempt to login with the invalid credentials', async function () {
  this.apiHelpers = this.apiHelpers || new APIHelpers();
  await this.apiHelpers.initialize();
  try {
    await this.apiHelpers.loginUser(this.invalidCredentials);
    this.invalidLoginSucceeded = true;
  } catch (error) {
    this.invalidLoginError = error;
  }
  logger.logStep('Attempt login with invalid credentials', 'PASSED');
});

Then('the login should be successful', async function () {
  expect(this.loginResponse.status).toBe(200);
  expect(this.loginResponse.data.token).toBeDefined();
  logger.logStep('Login successful', 'PASSED');
});

Then('the response should contain a valid access token', async function () {
  const token = this.loginResponse.data.token;
  expect(typeof token).toBe('string');
  expect(token.length).toBeGreaterThan(10);
  logger.logStep('Valid access token present', 'PASSED');
});

Then('the token should be stored for subsequent API calls', async function () {
  const protectedRes = await this.apiHelpers.testProtectedEndpoint('/auth/products?limit=1');
  expect(protectedRes.status).toBe(200);
  logger.logStep('Token stored and usable', 'PASSED');
});

Then('the login should fail with appropriate error', async function () {
  expect(this.invalidLoginError).toBeDefined();
  expect(this.invalidLoginError.response?.status).toBeGreaterThanOrEqual(400);
  logger.logStep('Invalid login failed as expected', 'PASSED');
});

Then('no access token should be returned', async function () {
  const token = this.invalidLoginError?.response?.data?.token;
  expect(token).toBeUndefined();
  logger.logStep('No token returned for invalid login', 'PASSED');
});

Then('the error message should be descriptive', async function () {
  const msg = this.invalidLoginError?.response?.data?.message;
  if (msg) {
    expect(typeof msg).toBe('string');
    expect(msg.length).toBeGreaterThan(0);
  }
  logger.logStep('Error message verified', 'PASSED');
});
