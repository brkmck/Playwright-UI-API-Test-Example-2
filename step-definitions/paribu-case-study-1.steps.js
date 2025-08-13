const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { logger } = require('../utils/Logger');
const { ParibuHomePage } = require('../pages/ParibuHomePage');
const { ParibuMarketsPage } = require('../pages/ParibuMarketsPage');
const { ParibuTradingPage } = require('../pages/ParibuTradingPage');

Given('I navigate to the Markets page from the header', async function () {
  this.home = this.home || new ParibuHomePage(this.page);
  await this.home.navigateToMarkets();
  this.markets = new ParibuMarketsPage(this.page);
  logger.logStep('Navigate to Markets page', 'PASSED');
});

When('I select the FAN filter', async function () {
  this.markets = this.markets || new ParibuMarketsPage(this.page);
  await this.markets.selectFanFilter();
  logger.logStep('Select FAN filter', 'PASSED');
});

When('I set the price change timeframe to 12 hours', async function () {
  await this.markets.setTimeframeTo12Hours();
  logger.logStep('Set timeframe to 12 hours', 'PASSED');
});

When('I click the third cryptocurrency in the list', async function () {
  const name = await this.markets.clickThirdCryptocurrency();
  this.selectedCryptoName = name;
  logger.logStep('Click third cryptocurrency', 'PASSED');
});

When('I enter the current price into the Unit Price field on the trading page', async function () {
  this.trading = new ParibuTradingPage(this.page);
  const currentPrice = await this.trading.getCurrentPriceFromTradingPage();
  this.unitPrice = currentPrice;
  await this.trading.switchToBuyTab();
  await this.trading.enterUnitPrice(currentPrice);
  logger.logStep('Enter current price into Unit Price field', 'PASSED');
});

When('I enter quantity {string}', async function (qty) {
  const quantity = parseFloat(qty);
  this.quantity = quantity;
  await this.trading.enterQuantity(quantity);
  logger.logStep(`Enter quantity ${qty}`, 'PASSED');
});

Then('the Total Price should equal Unit Price multiplied by quantity', async function () {
  const ok = await this.trading.verifyTotalPriceCalculation(this.unitPrice, this.quantity);
  expect(ok).toBeTruthy();
  logger.logStep('Verify total price calculation', 'PASSED');
});
