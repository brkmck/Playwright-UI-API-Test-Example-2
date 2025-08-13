const { BasePage } = require('./BasePage');

class ParibuLoginPage extends BasePage {
  constructor(page) {
    super(page);

    this.selectors = {
      countryCodeInput:
        '[data-testid="country-code"], select[name*="country"], select[aria-label*="Country"], [role="combobox"][aria-label*="Country"]',
      mobileNumberInput:
        '[data-testid="mobile-number"], input[name*="phone"], input[name*="mobile"], input[type="tel"]',
      passwordInput: '[data-testid="password"], input[type="password"], input[name*="password"]',
      loginButton:
        '[data-testid="login-submit"], button[type="submit"], button:has-text("Login"), button:has-text("Giriş")',
      errorMessage: '[data-testid="login-error"], .error, .alert, [role="alert"], [class*="error"]',
      cookieNotice:
        '[data-testid="cookie-notice"], .cookie-notice, .cookie-banner, [class*="cookie"]',
      cookieAcceptButton:
        '[data-testid="cookie-accept"], .cookie-accept, .accept-cookies, button:has-text("Accept"), button:has-text("Kabul Et")',
      cookieCloseButton:
        '[data-testid="cookie-close"], .cookie-close, .close-cookies, [class*="close"]',
    };
  }

  async goto() {
    return super.goto('/login');
  }

  async closeCookieNoticeIfPresent() {
    try {
      const notice = this.page.locator(this.selectors.cookieNotice);
      if (await notice.isVisible({ timeout: 3000 })) {
        const accept = this.page.locator(this.selectors.cookieAcceptButton);
        const close = this.page.locator(this.selectors.cookieCloseButton);
        if (await accept.isVisible({ timeout: 1000 })) await accept.click();
        else if (await close.isVisible({ timeout: 1000 })) await close.click();
        await this.page.waitForTimeout(500);
      }
    } catch {}
  }

  async fillCountryCode(value) {
    // Try select or combobox patterns
    const select = this.page.locator(this.selectors.countryCodeInput);
    if ((await select.count()) > 0) {
      try {
        await select.selectOption({ label: value }).catch(async () => {
          await select.selectOption({ value }).catch(async () => {
            await select.fill(value);
          });
        });
        return;
      } catch {}
    }
    // Fallback: type
    await this.typeText(this.selectors.countryCodeInput, value);
  }

  async fillMobileNumber(value) {
    await this.fillInput(this.selectors.mobileNumberInput, value);
  }

  async fillPassword(value) {
    await this.fillInput(this.selectors.passwordInput, value);
  }

  async clickLogin() {
    await this.clickElement(this.selectors.loginButton);
  }

  async getErrorMessage() {
    try {
      const el = this.page.locator(this.selectors.errorMessage).first();
      if (await el.isVisible({ timeout: 5000 })) {
        const text = await el.textContent();
        return text ? text.trim() : '';
      }
      return '';
    } catch {
      return '';
    }
  }
}

module.exports = { ParibuLoginPage };
