const { BasePage } = require('./BasePage');

class ParibuTradingPage extends BasePage {
  constructor(page) {
    super(page);

    // Initialize locators for Paribu trading page
    this.selectors = {
      // Buy-Sell Panel
      buySellPanel:
        '[data-testid="buy-sell-panel"], .buy-sell-panel, .trading-panel, [class*="panel"]',
      buyTab:
        '[data-testid="buy-tab"], .buy-tab, .buy, button:has-text("Buy"), button:has-text("Al")',
      sellTab:
        '[data-testid="sell-tab"], .sell-tab, .sell, button:has-text("Sell"), button:has-text("Sat")',

      // Form Fields
      unitPriceField:
        '[data-testid="unit-price"], .unit-price, input[name="price"], input[placeholder*="price"], input[placeholder*="fiyat"]',
      quantityField:
        '[data-testid="quantity"], .quantity, input[name="amount"], input[name="quantity"], input[placeholder*="amount"], input[placeholder*="miktar"]',
      totalPriceField:
        '[data-testid="total-price"], .total-price, .total, [class*="total"], [readonly]',

      // Price Information
      currentPriceDisplay:
        '[data-testid="current-price"], .current-price, .price-display, [class*="price"]',
      priceChange: '[data-testid="price-change"], .price-change, .change, [class*="change"]',

      // Trading Information
      tradingPair: '[data-testid="trading-pair"], .trading-pair, .pair, [class*="pair"]',
      marketCap: '[data-testid="market-cap"], .market-cap, .cap, [class*="cap"]',
      volume: '[data-testid="volume"], .volume, .vol, [class*="volume"]',

      // Action Buttons
      buyButton:
        '[data-testid="buy-button"], .buy-button, button:has-text("Buy"), button:has-text("Al")',
      sellButton:
        '[data-testid="sell-button"], .sell-button, button:has-text("Sell"), button:has-text("Sat")',
      previewButton:
        '[data-testid="preview-button"], .preview-button, button:has-text("Preview"), button:has-text("Önizleme")',

      // Loading states
      loadingSpinner: '[data-testid="loading"], .loading, .spinner, [class*="loading"]',

      // Error states
      errorMessage: '[data-testid="error"], .error, .error-message',
      validationError: '[data-testid="validation-error"], .validation-error, .error-text',

      // Success states
      successMessage: '[data-testid="success"], .success, .success-message',

      // Navigation
      backButton:
        '[data-testid="back-button"], .back-button, .back, button:has-text("Back"), button:has-text("Geri")',
      marketsLink:
        '[data-testid="markets-link"], .markets-link, a[href*="market"], a:has-text("Markets")',
    };
  }

  /**
   * Wait for trading page to load completely
   */
  async waitForTradingPageLoad() {
    try {
      logger.info('Waiting for trading page to load');

      // Wait for buy-sell panel to be visible
      await this.waitForElement(this.selectors.buySellPanel);

      // Wait for unit price field to be visible
      await this.waitForElement(this.selectors.unitPriceField);

      // Wait for any loading to complete
      await this.waitForLoadingToComplete();

      logger.info('Trading page loaded successfully');
    } catch (error) {
      logger.error('Trading page load wait failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Get current price from the trading page
   */
  async getCurrentPriceFromTradingPage() {
    try {
      logger.info('Attempting to get current price from trading page');

      // Wait for current price display to be visible
      await this.waitForElement(this.selectors.currentPriceDisplay);

      // Get current price text
      const currentPriceElement = this.page.locator(this.selectors.currentPriceDisplay).first();
      const priceText = await currentPriceElement.textContent();

      if (priceText) {
        // Extract numeric value from price text
        const priceMatch = priceText.match(/[\d,]+\.?\d*/);
        if (priceMatch) {
          const price = parseFloat(priceMatch[0].replace(/,/g, ''));
          logger.info('Current price retrieved from trading page successfully', {
            price,
            originalText: priceText,
          });
          return price;
        }
      }

      throw new Error('Could not extract numeric price from trading page price element');
    } catch (error) {
      logger.error('Failed to get current price from trading page', { error: error.message });
      throw error;
    }
  }

  /**
   * Enter unit price in the buy-sell panel
   */
  async enterUnitPrice(price) {
    try {
      logger.info(`Attempting to enter unit price: ${price}`);

      // Wait for unit price field to be visible and clickable
      await this.waitForElement(this.selectors.unitPriceField);

      // Clear the field first
      await this.page.fill(this.selectors.unitPriceField, '');

      // Enter the price
      await this.page.fill(this.selectors.unitPriceField, price.toString());

      // Verify the value was entered (wait until value matches)
      await this.page.waitForFunction(
        (sel, expected) => document.querySelector(sel)?.value === String(expected),
        this.selectors.unitPriceField,
        price.toString()
      );
      const actualValue = await this.page.inputValue(this.selectors.unitPriceField);
      if (actualValue !== price.toString()) {
        throw new Error(`Unit price input mismatch. Expected: ${price}, Actual: ${actualValue}`);
      }

      logger.info('Unit price entered successfully', { price });
      return true;
    } catch (error) {
      logger.error('Failed to enter unit price', { price, error: error.message });
      throw error;
    }
  }

  /**
   * Enter quantity in the buy-sell panel
   */
  async enterQuantity(quantity) {
    try {
      logger.info(`Attempting to enter quantity: ${quantity}`);

      // Wait for quantity field to be visible and clickable
      await this.waitForElement(this.selectors.quantityField);

      // Clear the field first
      await this.page.fill(this.selectors.quantityField, '');

      // Enter the quantity
      await this.page.fill(this.selectors.quantityField, quantity.toString());

      // Verify the value was entered (wait until value matches)
      await this.page.waitForFunction(
        (sel, expected) => document.querySelector(sel)?.value === String(expected),
        this.selectors.quantityField,
        quantity.toString()
      );
      const actualValue = await this.page.inputValue(this.selectors.quantityField);
      if (actualValue !== quantity.toString()) {
        throw new Error(`Quantity input mismatch. Expected: ${quantity}, Actual: ${actualValue}`);
      }

      logger.info('Quantity entered successfully', { quantity });
      return true;
    } catch (error) {
      logger.error('Failed to enter quantity', { quantity, error: error.message });
      throw error;
    }
  }

  /**
   * Get total price from the buy-sell panel
   */
  async getTotalPrice() {
    try {
      logger.info('Attempting to get total price from buy-sell panel');

      // Wait for total price field to be visible
      await this.waitForElement(this.selectors.totalPriceField);

      // Get total price text
      const totalPriceElement = this.page.locator(this.selectors.totalPriceField).first();
      const totalPriceText = await totalPriceElement.textContent();

      if (totalPriceText) {
        // Extract numeric value from total price text
        const priceMatch = totalPriceText.match(/[\d,]+\.?\d*/);
        if (priceMatch) {
          const totalPrice = parseFloat(priceMatch[0].replace(/,/g, ''));
          logger.info('Total price retrieved successfully', {
            totalPrice,
            originalText: totalPriceText,
          });
          return totalPrice;
        }
      }

      // Try to get value attribute if text content doesn't work
      const totalPriceValue = await totalPriceElement.getAttribute('value');
      if (totalPriceValue) {
        const totalPrice = parseFloat(totalPriceValue.replace(/,/g, ''));
        logger.info('Total price retrieved from value attribute', { totalPrice });
        return totalPrice;
      }

      throw new Error('Could not extract numeric total price from total price element');
    } catch (error) {
      logger.error('Failed to get total price', { error: error.message });
      throw error;
    }
  }

  /**
   * Verify total price calculation (Unit Price × Quantity = Total Price)
   */
  async verifyTotalPriceCalculation(unitPrice, quantity, expectedTotalPrice) {
    try {
      logger.info('Verifying total price calculation', { unitPrice, quantity, expectedTotalPrice });

      // Get actual total price from the page
      const actualTotalPrice = await this.getTotalPrice();

      // Calculate expected total price
      const calculatedTotalPrice = unitPrice * quantity;

      // Compare with tolerance for floating point precision
      const tolerance = 0.01;
      const isCorrect = Math.abs(actualTotalPrice - calculatedTotalPrice) <= tolerance;

      logger.info('Total price calculation verification completed', {
        unitPrice,
        quantity,
        expectedTotalPrice,
        actualTotalPrice,
        calculatedTotalPrice,
        isCorrect,
        difference: Math.abs(actualTotalPrice - calculatedTotalPrice),
      });

      return isCorrect;
    } catch (error) {
      logger.error('Total price calculation verification failed', { error: error.message });
      return false;
    }
  }

  /**
   * Switch to buy tab
   */
  async switchToBuyTab() {
    try {
      logger.info('Attempting to switch to buy tab');

      const buyTab = this.page.locator(this.selectors.buyTab);
      if (await buyTab.isVisible({ timeout: 5000 })) {
        await buyTab.click();
        logger.info('Switched to buy tab successfully');
        return true;
      } else {
        logger.warn('Buy tab not found, proceeding with current tab');
        return false;
      }
    } catch (error) {
      logger.warn('Failed to switch to buy tab, proceeding with current tab', {
        error: error.message,
      });
      return false;
    }
  }

  /**
   * Switch to sell tab
   */
  async switchToSellTab() {
    try {
      logger.info('Attempting to switch to sell tab');

      const sellTab = this.page.locator(this.selectors.sellTab);
      if (await sellTab.isVisible({ timeout: 5000 })) {
        await sellTab.click();
        logger.info('Switched to sell tab successfully');
        return true;
      } else {
        logger.warn('Sell tab not found, proceeding with current tab');
        return false;
      }
    } catch (error) {
      logger.warn('Failed to switch to sell tab, proceeding with current tab', {
        error: error.message,
      });
      return false;
    }
  }

  /**
   * Get trading pair information
   */
  async getTradingPairInfo() {
    try {
      const tradingPairElement = this.page.locator(this.selectors.tradingPair);
      if (await tradingPairElement.isVisible({ timeout: 5000 })) {
        const pairText = await tradingPairElement.textContent();
        logger.info('Trading pair information retrieved', { pair: pairText });
        return pairText ? pairText.trim() : 'Unknown';
      }
      return 'Unknown';
    } catch (error) {
      logger.error('Failed to get trading pair info', { error: error.message });
      return 'Unknown';
    }
  }

  /**
   * Complete the trading page setup for Case Study 1
   */
  async setupForCaseStudy1(unitPrice, quantity) {
    try {
      logger.info('Setting up Paribu trading page for Case Study 1', { unitPrice, quantity });

      // Wait for page to load
      await this.waitForTradingPageLoad();

      // Switch to buy tab (optional)
      await this.switchToBuyTab();

      // Enter unit price
      await this.enterUnitPrice(unitPrice);

      // Enter quantity
      await this.enterQuantity(quantity);

      // Wait until total price updates with any non-empty value
      await this.page.waitForFunction(
        () => {
          const totalEl = document.querySelector(
            '[data-testid="total-price"], .total-price, .total, [class*="total"], [readonly]'
          );
          return !!(totalEl && (totalEl.textContent?.trim() || totalEl.getAttribute('value')));
        },
        { timeout: 5000 }
      );

      logger.info('Trading page setup completed successfully for Case Study 1');
      return true;
    } catch (error) {
      logger.error('Trading page setup failed for Case Study 1', { error: error.message });
      throw error;
    }
  }

  /**
   * Verify all form fields are filled correctly
   */
  async verifyFormFieldsFilled(unitPrice, quantity) {
    try {
      logger.info('Verifying form fields are filled correctly');

      // Verify unit price
      const actualUnitPrice = await this.page.inputValue(this.selectors.unitPriceField);
      const isUnitPriceCorrect = actualUnitPrice === unitPrice.toString();

      // Verify quantity
      const actualQuantity = await this.page.inputValue(this.selectors.quantityField);
      const isQuantityCorrect = actualQuantity === quantity.toString();

      // Verify total price calculation
      const isTotalPriceCorrect = await this.verifyTotalPriceCalculation(unitPrice, quantity);

      const allCorrect = isUnitPriceCorrect && isQuantityCorrect && isTotalPriceCorrect;

      logger.info('Form fields verification completed', {
        unitPrice: { expected: unitPrice, actual: actualUnitPrice, correct: isUnitPriceCorrect },
        quantity: { expected: quantity, actual: actualQuantity, correct: isQuantityCorrect },
        totalPrice: { correct: isTotalPriceCorrect },
        overall: allCorrect,
      });

      return allCorrect;
    } catch (error) {
      logger.error('Form fields verification failed', { error: error.message });
      return false;
    }
  }
}

module.exports = { ParibuTradingPage };
