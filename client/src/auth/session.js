// US-12: keeps the sign-in session in this browser only (never in the code or GitHub).
const KEY = 'uniloop.session';
const listeners = new Set();

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

export function setSession(value) {
  if (value) localStorage.setItem(KEY, JSON.stringify(value));
  else localStorage.removeItem(KEY);
  listeners.forEach((listener) => listener(value));
}

/** Runs `listener` whenever the session changes (sign in, sign out, refresh). */
export function onSessionChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
