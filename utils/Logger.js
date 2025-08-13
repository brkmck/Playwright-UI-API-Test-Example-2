const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const { getEnvironmentConfig } = require('../config/environments');

class Logger {
  constructor() {
    const config = getEnvironmentConfig();

    const logFormat = winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.errors({ stack: true }),
      winston.format.json()
    );

    const consoleFormat = winston.format.combine(
      winston.format.colorize(),
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.printf(({ timestamp, level, message, ...meta }) => {
        return `${timestamp} [${level}]: ${message} ${Object.keys(meta).length ? JSON.stringify(meta, null, 2) : ''}`;
      })
    );

    const transports = [
      new DailyRotateFile({
        filename: config.logging.file,
        datePattern: 'YYYY-MM-DD',
        maxSize: '20m',
        maxFiles: '14d',
        level: config.logging.level,
      }),
    ];

    if (config.logging.console) {
      transports.push(
        new winston.transports.Console({
          format: consoleFormat,
          level: config.logging.level,
        })
      );
    }

    this.logger = winston.createLogger({
      level: config.logging.level,
      format: logFormat,
      transports,
      exitOnError: false,
    });
  }

  static getInstance() {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  info(message, meta) {
    this.logger.info(message, meta);
  }

  warn(message, meta) {
    this.logger.warn(message, meta);
  }

  error(message, meta) {
    this.logger.error(message, meta);
  }

  debug(message, meta) {
    this.logger.debug(message, meta);
  }

  logTestStart(testName, scenario) {
    this.info(`Test Started: ${testName}`, {
      testName,
      scenario,
      timestamp: new Date().toISOString(),
      environment: getEnvironmentConfig().name,
    });
  }

  logTestEnd(testName, status, duration) {
    this.info(`Test Ended: ${testName}`, {
      testName,
      status,
      duration,
      timestamp: new Date().toISOString(),
      environment: getEnvironmentConfig().name,
    });
  }

  logStep(stepName, status, details) {
    this.info(`Step: ${stepName}`, {
      stepName,
      status,
      details,
      timestamp: new Date().toISOString(),
    });
  }

  logError(error, context) {
    this.error(`Error in ${context || 'unknown context'}`, {
      error: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString(),
    });
  }

  logApiCall(method, url, statusCode, duration) {
    this.info(`API Call: ${method} ${url}`, {
      method,
      url,
      statusCode,
      duration,
      timestamp: new Date().toISOString(),
    });
  }

  logPageNavigation(url, pageTitle) {
    this.info(`Page Navigation: ${url}`, {
      url,
      pageTitle,
      timestamp: new Date().toISOString(),
    });
  }

  logElementInteraction(action, selector, success) {
    this.info(`Element Interaction: ${action}`, {
      action,
      selector,
      success,
      timestamp: new Date().toISOString(),
    });
  }
}

const logger = Logger.getInstance();

module.exports = { Logger, logger };
