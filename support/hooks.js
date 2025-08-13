const { Before, After, BeforeAll, AfterAll } = require('@cucumber/cucumber');
const { logger } = require('../utils/Logger');
const { getEnvironmentConfig } = require('../config/environments');

let testStartTime;

BeforeAll(async function () {
  const config = getEnvironmentConfig();
  logger.info('Test Suite Started', {
    environment: config.name,
    baseUrl: config.baseUrl,
    timestamp: new Date().toISOString(),
  });
});

Before(async function (scenario) {
  testStartTime = Date.now();

  logger.logTestStart(scenario.pickle.name, scenario.gherkinDocument.feature?.name);

  // Initialize browser for each scenario
  await this.initializeBrowser();

  // Log scenario details
  logger.info('Scenario Started', {
    scenarioName: scenario.pickle.name,
    featureName: scenario.gherkinDocument.feature?.name,
    tags: scenario.pickle.tags?.map(tag => tag.name) || [],
    environment: this.environmentConfig.name,
  });
});

After(async function (scenario) {
  const testDuration = Date.now() - testStartTime;
  const status = scenario.result?.status || 'UNKNOWN';

  // Take screenshot on failure
  if (status === 'FAILED') {
    try {
      await this.takeScreenshot(`failed_${scenario.pickle.name.replace(/\s+/g, '_')}`);
    } catch (error) {
      logger.error(error, 'Screenshot capture on failure');
    }
  }

  // Log test completion
  logger.logTestEnd(scenario.pickle.name, status, testDuration);

  // Cleanup resources
  await this.cleanup();

  // Log scenario completion
  logger.info('Scenario Completed', {
    scenarioName: scenario.pickle.name,
    status,
    duration: testDuration,
    screenshots: this.screenshots.length,
    environment: this.environmentConfig.name,
  });
});

AfterAll(async function () {
  const config = getEnvironmentConfig();
  logger.info('Test Suite Completed', {
    environment: config.name,
    timestamp: new Date().toISOString(),
  });
});

// Hook for specific tags
Before('@api', async function () {
  logger.info('API Test Setup', { environment: this.environmentConfig.name });
  // Additional API-specific setup if needed
});

Before('@ui', async function () {
  logger.info('UI Test Setup', { environment: this.environmentConfig.name });
  // Additional UI-specific setup if needed
});

Before('@smoke', async function () {
  logger.info('Smoke Test Setup', { environment: this.environmentConfig.name });
  // Additional smoke test setup if needed
});

Before('@regression', async function () {
  logger.info('Regression Test Setup', { environment: this.environmentConfig.name });
  // Additional regression test setup if needed
});

// Environment-specific hooks
Before('@test-env', async function () {
  if (this.environmentConfig.name !== 'Test Environment') {
    throw new Error(`Test environment hook triggered in ${this.environmentConfig.name}`);
  }
});

Before('@qa-env', async function () {
  if (this.environmentConfig.name !== 'QA Environment') {
    throw new Error(`QA environment hook triggered in ${this.environmentConfig.name}`);
  }
});

Before('@staging-env', async function () {
  if (this.environmentConfig.name !== 'Staging Environment') {
    throw new Error(`Staging environment hook triggered in ${this.environmentConfig.name}`);
  }
});

Before('@prod-env', async function () {
  if (this.environmentConfig.name !== 'Production Environment') {
    throw new Error(`Production environment hook triggered in ${this.environmentConfig.name}`);
  }
});

// Browser-specific hooks
Before('@chrome', async function () {
  await this.cleanup();
  await this.initializeBrowser('chromium');
});

Before('@firefox', async function () {
  await this.cleanup();
  await this.initializeBrowser('firefox');
});

Before('@safari', async function () {
  await this.cleanup();
  await this.initializeBrowser('webkit');
});

// Error handling hook
After('@error-handling', async function (scenario) {
  if (scenario.result?.status === 'FAILED') {
    logger.error(new Error(scenario.result.message || 'Unknown error'), 'Scenario execution');

    // Additional error handling logic
    try {
      // Log current page state
      if (this.page) {
        const url = await this.page.url();
        const title = await this.page.title();
        logger.info('Page state at failure', { url, title });
      }
    } catch (error) {
      logger.error(error, 'Error state logging');
    }
  }
});

// Performance monitoring hook
Before('@performance', async function () {
  logger.info('Performance test started', { environment: this.environmentConfig.name });
  // Performance monitoring setup
});

After('@performance', async function (scenario) {
  const duration = Date.now() - testStartTime;
  logger.info('Performance test completed', {
    scenarioName: scenario.pickle.name,
    duration,
    environment: this.environmentConfig.name,
  });

  // Performance assertions or logging
  if (duration > this.environmentConfig.timeout) {
    logger.warn('Performance threshold exceeded', {
      duration,
      threshold: this.environmentConfig.timeout,
    });
  }
});
