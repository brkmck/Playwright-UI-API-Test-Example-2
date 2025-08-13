async function globalTeardown(config) {
  console.log('🧹 Starting global teardown');

  // You can add global cleanup logic here, such as:
  // - Cleaning up test data
  // - Closing database connections
  // - Sending test results to external systems
  // - Environment cleanup

  console.log('✅ Global teardown completed');
}

module.exports = globalTeardown;
