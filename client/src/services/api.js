// The ONLY file that talks to the UniLoop backend.
// Locally, "/api" is forwarded to the Express server by Vite.
// When hosted, VITE_API_BASE_URL points to the Render backend.
import { getSession, setSession } from '../auth/session.js';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, details = {}) {
    super(message);
    this.status = status;
    this.details = details; // per-field messages, e.g. { item_name: "Item Name is required." }
  }
}

async function send(path, options, token) {
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    return await fetch(`${BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError('Cannot reach UniLoop right now. Please check your connection and try again.', 0);
  }
}

// US-12: sign-in tokens last 1 hour; this swaps an expired one for a fresh one.
let refreshing = null;
async function refreshSession() {
  const current = getSession();
  if (!current?.session?.refresh_token) return null;
  refreshing ??= send('/api/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: current.session.refresh_token }),
  })
    .then(async (response) => {
      if (!response.ok) {
        setSession(null);
        return null;
      }
      const fresh = await response.json();
      setSession(fresh);
      return fresh;
    })
    .catch(() => null)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

async function request(path, options = {}) {
  let token = getSession()?.session?.access_token;
  let response = await send(path, options, token);

  // Token expired? Refresh once and try again.
  if (response.status === 401 && token) {
    const fresh = await refreshSession();
    if (fresh) response = await send(path, options, fresh.session.access_token);
  }

  if (response.status === 204) return null;
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(body?.error || 'Something went wrong. Please try again.', response.status, body?.details);
  }
  return body;
}

const json = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

/** US-02: active listings, newest first. Empty filter values are skipped. */
export function getListings(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.append(key, value);
  });
  const query = params.toString();
  return request(`/api/p2p-listings${query ? `?${query}` : ''}`);
}

/** US-01: publish a listing (sign-in required). formData must include the photo file. */
export function createListing(formData) {
  return request('/api/p2p-listings', { method: 'POST', body: formData });
}

/** US-12: my own listings, including ended ones. */
export function getMyListings() {
  return request('/api/p2p-listings/mine');
}

/** US-12: remove one of my listings. */
export function removeListing(id) {
  return request(`/api/p2p-listings/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

/** US-09: "Ask UniLoop" plain-language search. */
export function askUniLoop(query) {
  return request('/api/ai/search', json('POST', { query }));
}

/** US-11: AI price suggestion (sign-in required). Sends only the item's name, category and details. */
export function suggestPrice({ item_name, category, info_details }) {
  return request('/api/ai/suggest-price', json('POST', { item_name, category, info_details }));
}

/** US-12: create an account; signs the user in. */
export async function signUp({ name, email, password }) {
  const result = await request('/api/auth/signup', json('POST', { name, email, password }));
  setSession(result);
  return result.user;
}

/** US-12: sign in. */
export async function signIn({ email, password }) {
  const result = await request('/api/auth/login', json('POST', { email, password }));
  setSession(result);
  return result.user;
}

/** US-12: check the saved session is still valid (refreshes it if needed). */
export async function loadCurrentUser() {
  if (!getSession()) return null;
  try {
    const { user } = await request('/api/auth/me');
    return user;
  } catch (error) {
    if (error.status === 401) setSession(null);
    return error.status === 401 ? null : getSession()?.user || null;
  }
}

/** US-12: sign out on this device (and end the session on the server). */
export async function signOut() {
  await request('/api/auth/logout', { method: 'POST' }).catch(() => {});
  setSession(null);
}
