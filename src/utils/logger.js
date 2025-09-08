/**
 * Custom Logging Middleware
 * Replaces console.log with a structured logging system
 */

class Logger {
  constructor() {
    this.logs = [];
    this.maxLogs = 1000; // Keep last 1000 logs in memory
    this.sessionId = this._generateSessionId();
    this.sequence = 0;
  }

  /**
   * Log an info message
   * @param {string} message - The log message
   * @param {Object} data - Additional data to log
   */
  info(message, data = {}) {
    this._log('INFO', message, data);
  }

  /**
   * Log a warning message
   * @param {string} message - The log message
   * @param {Object} data - Additional data to log
   */
  warn(message, data = {}) {
    this._log('WARN', message, data);
  }

  /**
   * Log an error message
   * @param {string} message - The log message
   * @param {Object} data - Additional data to log
   */
  error(message, data = {}) {
    this._log('ERROR', message, data);
  }

  /**
   * Log a debug message
   * @param {string} message - The log message
   * @param {Object} data - Additional data to log
   */
  debug(message, data = {}) {
    this._log('DEBUG', message, data);
  }

  /**
   * Internal logging method
   * @private
   */
  _log(level, message, data) {
    const timestamp = new Date().toISOString();
    const entryNumber = ++this.sequence;
    const logEntry = {
      id: `${this.sessionId}-${entryNumber}`,
      timestamp,
      level,
      message,
      data,
      userAgent: navigator.userAgent,
      url: window.location.href,
      sessionId: this.sessionId,
      seq: entryNumber
    };

    // Add to memory logs
    this.logs.push(logEntry);
    
    // Keep only the last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Store in localStorage for persistence across sessions
    try {
      const storedLogs = JSON.parse(localStorage.getItem('app_logs') || '[]');
      storedLogs.push(logEntry);
      
      // Keep only last 500 logs in localStorage
      if (storedLogs.length > 500) {
        storedLogs.splice(0, storedLogs.length - 500);
      }
      
      localStorage.setItem('app_logs', JSON.stringify(storedLogs));
    } catch (error) {
      // If localStorage fails, continue without storing
    }

    // In development, also output to browser console for debugging
    if (process.env.NODE_ENV === 'development') {
      const consoleMethod = level === 'ERROR' ? 'error' : 
                           level === 'WARN' ? 'warn' : 
                           level === 'DEBUG' ? 'debug' : 'log';
      
      console[consoleMethod](`[${timestamp}] ${level}: ${message}`, { ...data, sessionId: this.sessionId, seq: entryNumber });
    }
  }

  _generateSessionId() {
    try {
      if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
        const bytes = new Uint8Array(8);
        window.crypto.getRandomValues(bytes);
        return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) {}
    return Math.random().toString(36).slice(2, 10);
  }

  /**
   * Get all logs
   * @returns {Array} Array of log entries
   */
  getLogs() {
    return [...this.logs];
  }

  /**
   * Get logs from localStorage
   * @returns {Array} Array of stored log entries
   */
  getStoredLogs() {
    try {
      return JSON.parse(localStorage.getItem('app_logs') || '[]');
    } catch (error) {
      return [];
    }
  }

  /**
   * Clear all logs
   */
  clearLogs() {
    this.logs = [];
    localStorage.removeItem('app_logs');
  }
}

// Create singleton instance
const logger = new Logger();

export default logger;