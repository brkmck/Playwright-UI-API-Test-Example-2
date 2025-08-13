const common = {
  require: ['features/**/*.js', 'step-definitions/**/*.js', 'support/**/*.js'],
  format: [
    'progress-bar',
    'html:reports/cucumber-report.html',
    'json:reports/cucumber-report.json',
    'junit:reports/cucumber-report.xml',
    '@cucumber/pretty-formatter',
  ],
  formatOptions: {
    html: {
      title: 'Paribu Test Automation Report',
      theme: 'bootstrap',
    },
  },
  parallel: process.env.CUCUMBER_PARALLEL ? parseInt(process.env.CUCUMBER_PARALLEL) : 4,
  retry: process.env.CUCUMBER_RETRY ? parseInt(process.env.CUCUMBER_RETRY) : 2,
  publishQuiet: true,
};

module.exports = {
  default: {
    ...common,
    worldParameters: {
      environment: process.env.NODE_ENV || 'test',
    },
  },
  test: {
    ...common,
    worldParameters: {
      environment: 'test',
    },
  },
  qa: {
    ...common,
    worldParameters: {
      environment: 'qa',
    },
  },
  staging: {
    ...common,
    worldParameters: {
      environment: 'staging',
    },
  },
  production: {
    ...common,
    worldParameters: {
      environment: 'production',
    },
  },
};
