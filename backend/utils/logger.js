const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const LOG_LEVELS = {
  error: 'ERROR',
  warn: 'WARN',
  info: 'INFO',
  debug: 'DEBUG',
};

const getTimestamp = () => {
  return new Date().toISOString();
};

const writeLog = (level, message, data = null) => {
  const timestamp = getTimestamp();
  const logMessage = `[${timestamp}] [${level}] ${message}${data ? ': ' + JSON.stringify(data) : ''}`;
  
  // Log to console
  console[level === 'ERROR' ? 'error' : level === 'WARN' ? 'warn' : 'log'](logMessage);

  // Log to file
  const logFile = path.join(logsDir, `app-${new Date().toISOString().split('T')[0]}.log`);
  fs.appendFileSync(logFile, logMessage + '\n', 'utf8');
};

module.exports = {
  error: (message, data) => writeLog(LOG_LEVELS.error, message, data),
  warn: (message, data) => writeLog(LOG_LEVELS.warn, message, data),
  info: (message, data) => writeLog(LOG_LEVELS.info, message, data),
  debug: (message, data) => process.env.NODE_ENV === 'development' && writeLog(LOG_LEVELS.debug, message, data),
};
