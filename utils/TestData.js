const { getEnvironmentConfig } = require('../config/environments');

const TestData = {
  // Environment-specific configurations
  environments: {
    test: {
      baseUrl: 'https://test.paribu.com',
      apiUrl: 'https://api-test.paribu.com',
      timeout: 10000,
      retries: 2,
    },
    qa: {
      baseUrl: 'https://qa.paribu.com',
      apiUrl: 'https://api-qa.paribu.com',
      timeout: 15000,
      retries: 3,
    },
    staging: {
      baseUrl: 'https://staging.paribu.com',
      apiUrl: 'https://api-staging.paribu.com',
      timeout: 20000,
      retries: 3,
    },
    production: {
      baseUrl: 'https://www.paribu.com',
      apiUrl: 'https://api.paribu.com',
      timeout: 30000,
      retries: 1,
    },
  },

  // User credentials for different environments
  users: {
    test: {
      validUser: {
        email: 'test@paribu.com',
        password: 'TestPassword123!',
        role: 'user',
        permissions: ['read', 'trade'],
      },
      adminUser: {
        email: 'admin@paribu.com',
        password: 'AdminPassword123!',
        role: 'admin',
        permissions: ['read', 'trade', 'admin'],
      },
      invalidUser: {
        email: 'invalid@example.com',
        password: 'WrongPassword123!',
        role: 'none',
        permissions: [],
      },
      emptyCredentials: {
        email: '',
        password: '',
        role: 'none',
        permissions: [],
      },
    },
    qa: {
      validUser: {
        email: 'qa@paribu.com',
        password: 'QAPassword123!',
        role: 'user',
        permissions: ['read', 'trade'],
      },
    },
    staging: {
      validUser: {
        email: 'staging@paribu.com',
        password: 'StagingPassword123!',
        role: 'user',
        permissions: ['read', 'trade'],
      },
    },
    production: {
      validUser: {
        email: process.env.PROD_USER_EMAIL || 'prod@paribu.com',
        password: process.env.PROD_USER_PASSWORD || 'ProdPassword123!',
        role: 'user',
        permissions: ['read', 'trade'],
      },
    },
  },

  // Search terms and test data
  searchTerms: {
    cryptocurrencies: {
      bitcoin: 'Bitcoin',
      ethereum: 'Ethereum',
      btc: 'BTC',
      eth: 'ETH',
      bnb: 'BNB',
      ada: 'ADA',
      sol: 'SOL',
      invalid: 'InvalidCrypto123',
    },
    general: {
      news: 'Haber',
      wallet: 'Cüzdan',
      market: 'Piyasa',
      trading: 'Alım Satım',
    },
  },

  // URLs for different pages
  urls: {
    home: '/',
    login: '/login',
    register: '/register',
    market: '/market',
    wallet: '/wallet',
    news: '/news',
    profile: '/profile',
    settings: '/settings',
    support: '/support',
    about: '/about',
    terms: '/terms',
    privacy: '/privacy',
  },

  // Test timeouts and performance thresholds
  timeouts: {
    short: 5000,
    medium: 10000,
    long: 30000,
    veryLong: 60000,
    pageLoad: 15000,
    apiResponse: 10000,
    elementWait: 5000,
  },

  // Performance thresholds
  performance: {
    maxPageLoadTime: 5000,
    maxApiResponseTime: 3000,
    maxElementWaitTime: 2000,
    maxScreenshotTime: 1000,
  },

  // Expected messages and validation texts
  messages: {
    login: {
      success: 'Başarıyla giriş yapıldı',
      error: 'Hatalı e-posta veya şifre',
      requiredField: 'Bu alan zorunludur',
      invalidEmail: 'Geçerli bir e-posta adresi giriniz',
      passwordTooShort: 'Şifre en az 8 karakter olmalıdır',
      accountLocked: 'Hesabınız kilitlendi',
    },
    validation: {
      requiredField: 'Bu alan zorunludur',
      invalidFormat: 'Geçersiz format',
      tooShort: 'Çok kısa',
      tooLong: 'Çok uzun',
      invalidCharacter: 'Geçersiz karakter',
    },
    error: {
      networkError: 'Ağ hatası oluştu',
      serverError: 'Sunucu hatası',
      timeoutError: 'Zaman aşımı',
      unauthorized: 'Yetkisiz erişim',
      forbidden: 'Erişim engellendi',
      notFound: 'Sayfa bulunamadı',
    },
    success: {
      operationCompleted: 'İşlem tamamlandı',
      dataSaved: 'Veri kaydedildi',
      emailSent: 'E-posta gönderildi',
      passwordChanged: 'Şifre değiştirildi',
    },
  },

  // Market data and trading information
  marketData: {
    expectedCryptos: ['Bitcoin', 'Ethereum', 'BNB', 'Cardano', 'Solana', 'Polkadot', 'Ripple'],
    sortOptions: ['Fiyat', 'Değişim', 'Hacim', 'Piyasa Değeri', 'Sembol', 'İsim'],
    filterOptions: ['Tümü', 'Gainers', 'Losers', 'Trending', 'Favorites'],
    timeIntervals: ['1m', '5m', '15m', '1h', '4h', '1d', '1w', '1M'],
    orderTypes: ['Market', 'Limit', 'Stop Loss', 'Take Profit'],
    viewTypes: ['List', 'Grid', 'Chart', 'Compact'],
  },

  // API endpoints and test data
  api: {
    endpoints: {
      market: '/api/market',
      user: '/api/user',
      auth: '/api/auth',
      trading: '/api/trading',
      wallet: '/api/wallet',
      news: '/api/news',
    },
    testData: {
      marketData: {
        symbol: 'BTCUSDT',
        price: '50000',
        change: '2.5',
        volume: '1000000',
      },
      userData: {
        name: 'Test User',
        email: 'test@example.com',
        phone: '+905551234567',
      },
    },
    responseSchemas: {
      marketData: {
        required: ['symbol', 'price', 'change', 'volume'],
        properties: {
          symbol: { type: 'string' },
          price: { type: 'number' },
          change: { type: 'number' },
          volume: { type: 'number' },
        },
      },
    },
  },

  // Device configurations for responsive testing
  devices: {
    mobile: {
      width: 375,
      height: 667,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
    },
    tablet: {
      width: 768,
      height: 1024,
      userAgent: 'Mozilla/5.0 (iPad; CPU OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
    },
    desktop: {
      width: 1280,
      height: 720,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
    largeDesktop: {
      width: 1920,
      height: 1080,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
  },

  // Browser configurations
  browsers: {
    chrome: {
      name: 'chromium',
      channel: 'chrome',
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    },
    firefox: {
      name: 'firefox',
      channel: 'firefox',
      args: ['--no-sandbox'],
    },
    safari: {
      name: 'webkit',
      channel: 'webkit',
      args: [],
    },
  },

  // Test execution configurations
  execution: {
    parallel: {
      workers: 4,
      maxConcurrency: 2,
      retryFailed: true,
    },
    reporting: {
      generateHtml: true,
      generateJson: true,
      generateJUnit: true,
      screenshotsOnFailure: true,
      videosOnFailure: true,
    },
    logging: {
      level: 'info',
      console: true,
      file: true,
      dailyRotate: true,
      maxFiles: 14,
      maxSize: '20m',
    },
  },

  // Accessibility testing data
  accessibility: {
    ariaLabels: ['navigation', 'main', 'content', 'footer'],
    keyboardNavigation: ['Tab', 'Enter', 'Space', 'Arrow keys'],
    colorContrast: {
      minimum: 4.5,
      enhanced: 7.0,
    },
    focusIndicators: ['outline', 'border', 'background'],
  },

  // Security testing data
  security: {
    sqlInjection: ["' OR 1=1--", "'; DROP TABLE users--", "' UNION SELECT * FROM users--"],
    xssPayloads: [
      '<script>alert("XSS")</script>',
      'javascript:alert("XSS")',
      '"><img src=x onerror=alert("XSS")>',
    ],
    invalidTokens: ['invalid_token', 'expired_token', 'malformed_token'],
    rateLimitTests: [10, 50, 100, 1000],
  },

  // Get current environment configuration
  getCurrentEnvironment() {
    const env = process.env.NODE_ENV || 'test';
    return this.environments[env] || this.environments.test;
  },

  // Get user data for current environment
  getCurrentUserData() {
    const env = process.env.NODE_ENV || 'test';
    return this.users[env] || this.users.test;
  },

  // Get timeout for current environment
  getCurrentTimeout() {
    const env = this.getCurrentEnvironment();
    return env.timeout;
  },

  // Get base URL for current environment
  getCurrentBaseUrl() {
    const env = this.getCurrentEnvironment();
    return env.baseUrl;
  },

  // Get API URL for current environment
  getCurrentApiUrl() {
    const env = this.getCurrentEnvironment();
    return env.apiUrl;
  },
};

module.exports = { TestData };
