/**
 * URL Validation Utilities
 */

/**
 * Validate if a string is a valid URL
 * @param {string} url - The URL to validate
 * @returns {boolean} True if valid URL
 */
export const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validate shortcode format
 * @param {string} shortcode - The shortcode to validate
 * @returns {Object} Validation result with isValid and message
 */
export const validateShortcode = (shortcode) => {
  if (!shortcode || shortcode.trim() === '') {
    return { isValid: true, message: '' }; // Empty is valid (auto-generate)
  }

  const trimmed = shortcode.trim();
  
  // Check length (3-20 characters)
  if (trimmed.length < 3) {
    return { isValid: false, message: 'Shortcode must be at least 3 characters long' };
  }
  
  if (trimmed.length > 20) {
    return { isValid: false, message: 'Shortcode must be no more than 20 characters long' };
  }

  // Check if alphanumeric only
  const alphanumericRegex = /^[a-zA-Z0-9]+$/;
  if (!alphanumericRegex.test(trimmed)) {
    return { isValid: false, message: 'Shortcode must contain only letters and numbers' };
  }

  return { isValid: true, message: '' };
};

/**
 * Validate expiry time
 * @param {string|number} expiry - The expiry time in minutes
 * @returns {Object} Validation result with isValid, message, and parsed value
 */
export const validateExpiry = (expiry) => {
  if (!expiry || expiry === '') {
    return { isValid: true, message: '', value: 30 }; // Default 30 minutes
  }

  const parsed = parseInt(expiry, 10);
  
  if (isNaN(parsed)) {
    return { isValid: false, message: 'Expiry must be a valid number', value: null };
  }

  if (parsed < 1) {
    return { isValid: false, message: 'Expiry must be at least 1 minute', value: null };
  }

  if (parsed > 10080) { // 7 days in minutes
    return { isValid: false, message: 'Expiry cannot exceed 7 days (10080 minutes)', value: null };
  }

  return { isValid: true, message: '', value: parsed };
};

/**
 * Generate a random shortcode using Web Crypto when available
 * @param {number} length - Length of the shortcode (default: 6)
 * @returns {string} Generated shortcode
 */
export const generateShortcode = (length = 6) => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const alphabetLength = alphabet.length;

  // Use cryptographically strong randomness if possible
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const bytes = new Uint8Array(length);
    window.crypto.getRandomValues(bytes);
    let code = '';
    for (let i = 0; i < length; i++) {
      code += alphabet[bytes[i] % alphabetLength];
    }
    return code;
  }

  // Fallback to Math.random
  let result = '';
  for (let i = 0; i < length; i++) {
    result += alphabet.charAt(Math.floor(Math.random() * alphabetLength));
  }
  return result;
};

/**
 * Check if shortcode is unique
 * @param {string} shortcode - The shortcode to check
 * @param {Array} existingUrls - Array of existing URL objects
 * @returns {boolean} True if unique
 */
export const isShortcodeUnique = (shortcode, existingUrls) => {
  return !existingUrls.some(url => url.shortcode === shortcode);
};