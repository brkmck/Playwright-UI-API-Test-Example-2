const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { logger } = require('../utils/Logger');

When(
  'I send a request to the Products endpoint with the stored token and limit {int}',
  async function (limit) {
    this.apiHelpers = this.apiHelpers || new (require('../utils/APIHelpers').APIHelpers)();
    const response = await this.apiHelpers.getProductsWithLimit(limit);
    this.lastProductsResponse = response;
    logger.logStep(`Request products with limit ${limit}`, 'PASSED');
  }
);

Then('the response should contain exactly {int} products', async function (expected) {
  const count = this.lastProductsResponse?.data?.products?.length || 0;
  expect(count).toBe(expected);
  logger.logStep(`Verify response contains exactly ${expected} products`, 'PASSED');
});

Then('the products array should match the limit value exactly', async function () {
  const expected = this.lastProductsResponse?.data?.limit;
  const actual = this.lastProductsResponse?.data?.products?.length || 0;
  expect(actual).toBe(expected);
  logger.logStep('Verify products array length matches limit', 'PASSED');
});

Then('the response should include pagination metadata', async function () {
  const data = this.lastProductsResponse?.data || {};
  expect(typeof data.total).toBe('number');
  expect(typeof data.skip).toBe('number');
  expect(typeof data.limit).toBe('number');
  logger.logStep('Verify pagination metadata present', 'PASSED');
});
