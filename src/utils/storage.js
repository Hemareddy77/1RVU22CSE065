/**
 * Storage utilities for managing shortened URLs
 */

const STORAGE_KEY = 'shortened_urls';
const CLICKS_KEY = 'url_clicks';

// Safe JSON helpers
const safeParse = (text, fallback) => {
  try {
    return JSON.parse(text);
  } catch (e) {
    return fallback;
  }
};

const readKey = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? safeParse(raw, fallback) : fallback;
  } catch (e) {
    return fallback;
  }
};

const writeKey = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Swallow quota errors silently to avoid crashing the app
    console.error('LocalStorage write failed:', error);
  }
};

/**
 * Get all shortened URLs from localStorage
 * @returns {Array} Array of shortened URL objects
 */
export const getShortenedUrls = () => {
  return readKey(STORAGE_KEY, []);
};

/**
 * Save shortened URLs to localStorage
 * @param {Array} urls - Array of shortened URL objects
 */
export const saveShortenedUrls = (urls) => {
  writeKey(STORAGE_KEY, urls);
};

// Generate a unique, sortable ID using time and crypto entropy
const generateId = () => {
  const time = Date.now().toString(36);
  let entropy = '';
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const bytes = new Uint8Array(6);
    window.crypto.getRandomValues(bytes);
    entropy = Array.from(bytes).map(b => b.toString(36).padStart(2, '0')).join('');
  } else {
    entropy = Math.random().toString(36).slice(2, 10);
  }
  return `${time}-${entropy}`;
};

/**
 * Add a new shortened URL
 * @param {Object} urlData - The URL data to add
 * @returns {Object} The added URL object
 */
export const addShortenedUrl = (urlData) => {
  const urls = getShortenedUrls();
  const newUrl = {
    id: generateId(),
    ...urlData,
    createdAt: new Date().toISOString(),
    clickCount: 0
  };
  
  urls.push(newUrl);
  saveShortenedUrls(urls);
  return newUrl;
};

/**
 * Update a shortened URL
 * @param {string} id - The URL ID
 * @param {Object} updates - The updates to apply
 */
export const updateShortenedUrl = (id, updates) => {
  const urls = getShortenedUrls();
  const index = urls.findIndex(url => url.id === id);
  
  if (index !== -1) {
    urls[index] = { ...urls[index], ...updates };
    saveShortenedUrls(urls);
  }
};

/**
 * Get click data for a URL
 * @param {string} urlId - The URL ID
 * @returns {Array} Array of click objects
 */
export const getClickData = (urlId) => {
  const allClicks = readKey(CLICKS_KEY, {});
  return allClicks[urlId] || [];
};

/**
 * Add click data for a URL
 * @param {string} urlId - The URL ID
 * @param {Object} clickData - The click data
 */
export const addClickData = (urlId, clickData) => {
  const allClicks = readKey(CLICKS_KEY, {});
  if (!allClicks[urlId]) {
    allClicks[urlId] = [];
  }
  allClicks[urlId].push({
    timestamp: new Date().toISOString(),
    ...clickData
  });
  writeKey(CLICKS_KEY, allClicks);
  
  // Update click count
  const urls = getShortenedUrls();
  const urlIndex = urls.findIndex(url => url.id === urlId);
  if (urlIndex !== -1) {
    urls[urlIndex].clickCount = allClicks[urlId].length;
    saveShortenedUrls(urls);
  }
};

/**
 * Get approximate location based on browser info
 * @returns {Object} Location data
 */
export const getApproximateLocation = () => {
  // Mock implementation in lieu of permissioned geolocation
  return {
    country: 'Unknown',
    city: 'Unknown',
    coordinates: null
  };
};

/**
 * Get referrer information
 * @returns {string} Referrer URL
 */
export const getReferrer = () => {
  return document.referrer || 'Direct';
};

/**
 * Check if a URL has expired
 * @param {Object} urlData - The URL data object
 * @returns {boolean} True if expired
 */
export const isUrlExpired = (urlData) => {
  const now = new Date();
  const expiryTime = new Date(urlData.expiresAt);
  return now > expiryTime;
};

/**
 * Clean up expired URLs
 * @returns {number} Number of URLs cleaned up
 */
export const cleanupExpiredUrls = () => {
  const urls = getShortenedUrls();
  const activeUrls = urls.filter(url => !isUrlExpired(url));
  
  if (activeUrls.length !== urls.length) {
    saveShortenedUrls(activeUrls);
    return urls.length - activeUrls.length;
  }
  
  return 0;
};