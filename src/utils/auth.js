// Simple client-side auth utility (demo only; no backend)

const AUTH_KEY = 'aurora_auth_user';

const readUser = () => {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
};

const writeUser = (user) => {
  try {
    if (user) {
      localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_KEY);
    }
  } catch (e) {}
};

const listeners = new Set();

const notify = () => {
  const user = readUser();
  listeners.forEach((fn) => {
    try { fn(user); } catch {}
  });
};

export const getCurrentUser = () => readUser();

export const isAuthenticated = () => !!readUser();

export const login = async ({ email, password }) => {
  // Demo: accept any non-empty email/pass, and derive a display name
  const emailTrim = String(email || '').trim();
  const passTrim = String(password || '').trim();
  if (!emailTrim || !passTrim) {
    throw new Error('Email and password are required');
  }
  const displayName = emailTrim.split('@')[0] || 'User';
  const user = { id: Date.now().toString(36), email: emailTrim, name: displayName };
  writeUser(user);
  notify();
  return user;
};

export const logout = () => {
  writeUser(null);
  notify();
};

export const onAuthChange = (callback) => {
  if (typeof callback === 'function') {
    listeners.add(callback);
    return () => listeners.delete(callback);
  }
  return () => {};
};
