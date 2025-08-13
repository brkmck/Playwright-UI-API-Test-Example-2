const { config } = require('dotenv');

// Load environment variables based on NODE_ENV
const nodeEnv = process.env.NODE_ENV || 'test';
config({ path: `.env.${nodeEnv}` });

const environments = {
  test: {
    name: 'Test Environment',
    baseUrl: process.env.BASE_URL || 'https://test.paribu.com',
    apiUrl: process.env.API_URL || 'https://test-api.paribu.com',
    timeout: parseInt(process.env.TEST_TIMEOUT || '30000'),
    retries: parseInt(process.env.RETRY_COUNT || '2'),
    headless: process.env.HEADLESS !== 'false',
    slowMo: parseInt(process.env.SLOW_MO || '0'),
    viewport: {
      width: parseInt(process.env.VIEWPORT_WIDTH || '1280'),
      height: parseInt(process.env.VIEWPORT_HEIGHT || '720'),
    },
    credentials: {
      testUser: {
        email: process.env.TEST_USER_EMAIL || 'test@example.com',
        password: process.env.TEST_USER_PASSWORD || 'TestPassword123!',
      },
      adminUser: {
        email: process.env.ADMIN_USER_EMAIL || 'admin@example.com',
        password: process.env.ADMIN_USER_PASSWORD || 'AdminPassword123!',
      },
    },
    logging: {
      level: process.env.LOG_LEVEL || 'info',
      file: 'logs/test.log',
      console: true,
    },
  },
  qa: {
    name: 'QA Environment',
    baseUrl: process.env.BASE_URL || 'https://qa.paribu.com',
    apiUrl: process.env.API_URL || 'https://qa-api.paribu.com',
    timeout: parseInt(process.env.TEST_TIMEOUT || '45000'),
    retries: parseInt(process.env.RETRY_COUNT || '1'),
    headless: process.env.HEADLESS !== 'false',
    slowMo: parseInt(process.env.SLOW_MO || '0'),
    viewport: {
      width: parseInt(process.env.VIEWPORT_WIDTH || '1280'),
      height: parseInt(process.env.VIEWPORT_HEIGHT || '720'),
    },
    credentials: {
      testUser: {
        email: process.env.TEST_USER_EMAIL || 'qa-test@example.com',
        password: process.env.TEST_USER_PASSWORD || 'QATestPassword123!',
      },
      adminUser: {
        email: process.env.ADMIN_USER_EMAIL || 'qa-admin@example.com',
        password: process.env.ADMIN_USER_PASSWORD || 'QAAdminPassword123!',
      },
    },
    logging: {
      level: process.env.LOG_LEVEL || 'info',
      file: 'logs/qa.log',
      console: true,
    },
  },
  staging: {
    name: 'Staging Environment',
    baseUrl: process.env.BASE_URL || 'https://staging.paribu.com',
    apiUrl: process.env.API_URL || 'https://staging-api.paribu.com',
    timeout: parseInt(process.env.TEST_TIMEOUT || '60000'),
    retries: parseInt(process.env.RETRY_COUNT || '1'),
    headless: process.env.HEADLESS !== 'false',
    slowMo: parseInt(process.env.SLOW_MO || '0'),
    viewport: {
      width: parseInt(process.env.VIEWPORT_WIDTH || '1280'),
      height: parseInt(process.env.VIEWPORT_HEIGHT || '720'),
    },
    credentials: {
      testUser: {
        email: process.env.TEST_USER_EMAIL || 'staging-test@example.com',
        password: process.env.TEST_USER_PASSWORD || 'StagingTestPassword123!',
      },
      adminUser: {
        email: process.env.ADMIN_USER_EMAIL || 'staging-admin@example.com',
        password: process.env.ADMIN_USER_PASSWORD || 'StagingAdminPassword123!',
      },
    },
    logging: {
      level: process.env.LOG_LEVEL || 'warn',
      file: 'logs/staging.log',
      console: false,
    },
  },
  production: {
    name: 'Production Environment',
    baseUrl: process.env.BASE_URL || 'https://www.paribu.com',
    apiUrl: process.env.API_URL || 'https://api.paribu.com',
    timeout: parseInt(process.env.TEST_TIMEOUT || '90000'),
    retries: parseInt(process.env.RETRY_COUNT || '0'),
    headless: true,
    slowMo: 0,
    viewport: {
      width: parseInt(process.env.VIEWPORT_WIDTH || '1280'),
      height: parseInt(process.env.VIEWPORT_HEIGHT || '720'),
    },
    credentials: {
      testUser: {
        email: process.env.TEST_USER_EMAIL || 'prod-test@example.com',
        password: process.env.TEST_USER_PASSWORD || 'ProdTestPassword123!',
      },
      adminUser: {
        email: process.env.ADMIN_USER_EMAIL || 'prod-admin@example.com',
        password: process.env.ADMIN_USER_PASSWORD || 'ProdAdminPassword123!',
      },
    },
    logging: {
      level: process.env.LOG_LEVEL || 'error',
      file: 'logs/production.log',
      console: false,
    },
  },
};

const getEnvironmentConfig = () => {
  const env = environments[nodeEnv];
  if (!env) {
    throw new Error(
      `Environment '${nodeEnv}' not found. Available environments: ${Object.keys(environments).join(', ')}`
    );
  }
  return env;
};

const getCurrentEnvironment = () => nodeEnv;
const getAllEnvironments = () => Object.keys(environments);

module.exports = {
  getEnvironmentConfig,
  getCurrentEnvironment,
  getAllEnvironments,
};
