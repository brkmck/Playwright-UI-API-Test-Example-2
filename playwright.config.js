const { defineConfig, devices } = require('@playwright/test');

/**
 * Playwright configuration for Cucumber BDD tests only
 * This config provides browser configurations that Cucumber tests can use
 */
module.exports = defineConfig({
  // No testDir specified since we're using Cucumber
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  // Minimal reporter configuration for Cucumber integration
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/results.xml' }],
  ],

  use: {
    baseURL: 'https://www.paribu.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    // Enable incognito mode and fullscreen
    launchOptions: {
      args: [
        '--incognito',
        '--start-maximized',
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor',
      ],
    },
  },

  projects: [
    // Chrome Browser
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: { width: 1920, height: 1080 },
        launchOptions: {
          args: [
            '--incognito',
            '--start-maximized',
            '--disable-web-security',
            '--disable-features=VizDisplayCompositor',
            '--no-sandbox',
            '--disable-setuid-sandbox',
          ],
        },
      },
    },

    // Firefox Browser
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        viewport: { width: 1920, height: 1080 },
        launchOptions: {
          args: ['--private', '--start-maximized', '--disable-web-security'],
        },
      },
    },

    // Edge Browser
    {
      name: 'edge',
      use: {
        ...devices['Desktop Edge'],
        channel: 'msedge',
        viewport: { width: 1920, height: 1080 },
        launchOptions: {
          args: ['--inprivate', '--start-maximized', '--disable-web-security'],
        },
      },
    },

    // Mobile Chrome
    {
      name: 'Mobile Chrome',
      use: {
        ...devices['Pixel 5'],
        launchOptions: {
          args: ['--incognito', '--disable-web-security'],
        },
      },
    },

    // Mobile Safari
    {
      name: 'Mobile Safari',
      use: {
        ...devices['iPhone 12'],
        launchOptions: {
          args: ['--private', '--disable-web-security'],
        },
      },
    },

    // Tablet
    {
      name: 'Tablet',
      use: {
        ...devices['iPad Pro 11 landscape'],
        launchOptions: {
          args: ['--incognito', '--disable-web-security'],
        },
      },
    },
  ],

  outputDir: 'test-results/',
  globalSetup: './global-setup.js',
  globalTeardown: './global-teardown.js',
});
