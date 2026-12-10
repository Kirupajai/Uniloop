// Guardrails around the AI search (spec 002 §5). Plain functions with no
// database or network access, so each rule is easy to read and to test.

export const MAX_QUERY_LENGTH = 300;
export const OFF_TOPIC_MESSAGE = 'I can only help you find campus rental items.';
export const FALLBACK_MESSAGE = 'AI Assistant is temporarily unavailable — showing standard catalog results.';

/** G5 kill switch: AI runs only when switched on AND a real key is set. */
export function isAiEnabled() {
  const key = process.env.GEMINI_API_KEY || '';
  return process.env.AI_ENABLED === 'true' && key.length > 0 && !/PASTE|your-gemini/i.test(key);
}

/** G3 privacy: remove emails, phone numbers and room numbers before anything is sent to the AI. */
export function redactPersonalData(text) {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[removed]')
    .replace(/\b(?:hostel\s+)?(?:room|rm)\s*(?:no\.?|number|#)?\s*[A-Z]?-?\d+[A-Z]?\b/gi, '[removed]')
    .replace(/\+?\d(?:[\s-]?\d){6,}/g, '[removed]');
}

/** G6: the request must be 1–300 characters. Returns an error message, or null if fine. */
export function checkQuery(query) {
  if (typeof query !== 'string' || !query.trim()) return 'Please type what you are looking for.';
  if (query.trim().length > MAX_QUERY_LENGTH) {
    return `Please keep your request under ${MAX_QUERY_LENGTH} characters.`;
  }
  return null;
}

// Gemini is asked for "+05:30" times; if it forgets the zone, assume campus time (IST).
function withIndiaZone(value) {
  if (typeof value !== 'string') return '';
  const text = value.trim();
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(text) ? `${text}+05:30` : text;
}

/**
 * G2: turns the AI's answer into the same shape as Browse filter input, so it can be
 * checked by validateListingFilters — anything invalid is then dropped.
 */
export function aiAnswerToFilterInput(answer = {}) {
  return {
    category: typeof answer.category === 'string' ? answer.category : '',
    maxPrice: typeof answer.maxPrice === 'number' ? String(answer.maxPrice) : '',
    neededFrom: withIndiaZone(answer.neededFrom),
    neededTo: withIndiaZone(answer.neededTo),
  };
}

/** Builds the "AI Suggestion" text from the CHECKED filters, never from AI free text. */
export function describeFilters(filters = {}) {
  const parts = [filters.category || 'All items'];
  if (filters.maxPrice) parts.push(`up to ₹${filters.maxPrice.toLocaleString('en-IN')}`);

  const inIndia = { timeZone: 'Asia/Kolkata' };
  const dayOf = (iso) =>
    new Intl.DateTimeFormat('en-IN', { ...inIndia, weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(iso));
  const timeOf = (iso) =>
    new Intl.DateTimeFormat('en-IN', { ...inIndia, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso));
  const format = (iso) => `${dayOf(iso)}, ${timeOf(iso)}`;

  if (filters.neededFrom && filters.neededTo) {
    // Same day → show the date once: "Sat, 12 Dec, 12:00 → 17:00"
    const sameDay = dayOf(filters.neededFrom) === dayOf(filters.neededTo);
    parts.push(`${format(filters.neededFrom)} → ${sameDay ? timeOf(filters.neededTo) : format(filters.neededTo)}`);
  } else if (filters.neededFrom) {
    parts.push(`from ${format(filters.neededFrom)}`);
  } else if (filters.neededTo) {
    parts.push(`until ${format(filters.neededTo)}`);
  }
  return parts.join(' · ');
}

const STOP_WORDS = new Set(
  ('need needs want wants looking look find get rent renting hire borrow please the and for with from this that ' +
    'any some can could would like have has who what when where under below less than upto max maximum price cheap ' +
    'rupees rs inr day days hour hours today tomorrow week weekend morning afternoon evening night between until till ' +
    'about near campus item items someone anyone call contact phone mobile number mail email whatsapp monday tuesday wednesday thursday friday saturday sunday removed')
    .split(' ')
);

/** Fallback search words: letters/digits only, 3+ characters, no filler words, at most 5. */
export function extractKeywords(text) {
  const words = (text.toLowerCase().match(/[a-z0-9]+/g) || []).filter(
    (word) => word.length >= 3 && !/^\d+$/.test(word) && !STOP_WORDS.has(word)
  );
  return [...new Set(words)].slice(0, 5);
}

// ---------------------------------------------------------------------------
// US-11: AI Price Suggester guardrails (Deliverable 6, Guardrail 2)
// ---------------------------------------------------------------------------

export const PRICE_BAND = { min: 50, max: 2000 }; // ₹ per day
export const PRICE_LABEL = 'AI Suggestion — You decide the final price';
export const PRICE_FALLBACK_MESSAGE = 'AI Assistant is temporarily unavailable — please set your own price.';
export const PRICE_OFF_TOPIC_MESSAGE = 'Describe a real item in the name and details first, then ask for a suggestion.';

/**
 * Guardrail 2: clamps the AI's range into the safe band (₹50–₹2,000/day),
 * rounds to the nearest ₹10 and makes sure low ≤ high.
 * Returns null when the AI gave no usable numbers.
 */
export function clampPriceRange(low, high) {
  const usable = [low, high].filter((n) => typeof n === 'number' && Number.isFinite(n) && n > 0);
  if (usable.length === 0) return null;

  const clamp = (n) => Math.min(PRICE_BAND.max, Math.max(PRICE_BAND.min, Math.round(n / 10) * 10));
  const values = usable.map(clamp).sort((a, b) => a - b);
  const result = { low: values[0], high: values[values.length - 1] };
  const original = usable.map((n) => Math.round(n / 10) * 10);
  result.clamped = original.some((n) => n < PRICE_BAND.min || n > PRICE_BAND.max);
  return result;
}
