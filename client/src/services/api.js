// The ONLY file that talks to the UniLoop backend.
// Locally, "/api" is forwarded to the Express server by Vite.
// When hosted, VITE_API_BASE_URL points to the Render backend.
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, details = {}) {
    super(message);
    this.status = status;
    this.details = details; // per-field messages, e.g. { item_name: "Item Name is required." }
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, options);
  } catch {
    throw new ApiError('Cannot reach UniLoop right now. Please check your connection and try again.', 0);
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(body?.error || 'Something went wrong. Please try again.', response.status, body?.details);
  }
  return body;
}

/** US-02: active listings, newest first. Empty filter values are skipped. */
export function getListings(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.append(key, value);
  });
  const query = params.toString();
  return request(`/api/p2p-listings${query ? `?${query}` : ''}`);
}

/** US-01: publish a listing. formData must include the photo file. */
export function createListing(formData) {
  return request('/api/p2p-listings', { method: 'POST', body: formData });
}

/** US-09: "Ask UniLoop" plain-language search. */
export function askUniLoop(query) {
  return request('/api/ai/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
}
