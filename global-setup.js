const { chromium } = require('@playwright/test');

async function globalSetup(config) {
  const { baseURL } = config.projects[0].use;

  console.log(`🚀 Starting global setup for: ${baseURL}`);

  // You can add global setup logic here, such as:
  // - Setting up test data
  // - Authentication setup
  // - Database cleanup
  // - Environment preparation

  console.log('✅ Global setup completed');
}

module.exports = globalSetup;
