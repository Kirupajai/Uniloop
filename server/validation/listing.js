// Server-side rules for a new P2P listing (constitution §3, spec.md US-01).
// Never trust the browser: every field is checked again here.

export const CATEGORIES = ['Vehicles', 'Electronics', 'Utensils & Cookware', 'Stationery', 'Gym & Workout', 'Health Aids', 'Other'];

const MAX_LENGTH = {
  item_name: 100,
  info_details: 1000,
  contact_details: 200,
};
const MAX_PRICE_INR = 100000;

// Friendly names used in error messages, so users see "Item Name", not "item_name".
export const FIELD_LABELS = {
  item_name: 'Item Name',
  category: 'Category',
  photo: 'Photo',
  info_details: 'Information Details',
  price_inr: 'Rental Price',
  available_from: 'Available From',
  available_to: 'Available To',
  contact_details: 'Contact Details',
};

// Dates must include a time zone (e.g. "2026-12-12T10:00:00.000Z" or "+05:30"),
// so the server never guesses which time zone the user meant.
const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function parseDate(value) {
  const text = cleanText(value);
  if (!ISO_WITH_ZONE.test(text)) return null;
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Checks a listing submitted from the "List an Item" form.
 * @param {object} body  Text fields from the request.
 * @param {object|undefined} file  The uploaded photo (from multer), if any.
 * @param {Date} now  Current time (passed in so it can be tested).
 * @returns {{ errors: object, value: object }}  errors is empty when everything is valid.
 */
export function validateListing(body = {}, file, now = new Date()) {
  const errors = {};
  const value = {};

  // 1. Item Name, 3. Information Details, 6. Contact Details — required text
  for (const field of ['item_name', 'info_details', 'contact_details']) {
    const text = cleanText(body[field]);
    if (!text) {
      errors[field] = `${FIELD_LABELS[field]} is required.`;
    } else if (text.length > MAX_LENGTH[field]) {
      errors[field] = `${FIELD_LABELS[field]} must be ${MAX_LENGTH[field]} characters or fewer.`;
    } else {
      value[field] = text;
    }
  }

  // Category — must be one of the five agreed categories
  const category = cleanText(body.category);
  if (!category) {
    errors.category = 'Category is required.';
  } else if (!CATEGORIES.includes(category)) {
    errors.category = `Category must be one of: ${CATEGORIES.join(', ')}.`;
  } else {
    value.category = category;
  }

  // 2. Photo — must be uploaded (type and size are checked by the upload middleware)
  if (!file) {
    errors.photo = 'Photo is required.';
  }

  // 4. Rental Price — a number greater than ₹0
  const priceText = cleanText(String(body.price_inr ?? ''));
  const price = Number(priceText);
  if (!priceText) {
    errors.price_inr = 'Rental Price is required.';
  } else if (!Number.isFinite(price)) {
    errors.price_inr = 'Rental Price must be a number.';
  } else if (price <= 0) {
    errors.price_inr = 'Rental Price must be more than ₹0.';
  } else if (price > MAX_PRICE_INR) {
    errors.price_inr = `Rental Price must be ₹${MAX_PRICE_INR.toLocaleString('en-IN')} or less.`;
  } else {
    value.price_inr = Math.round(price * 100) / 100;
  }

  // 5. Available Time Frame — both dates valid, end after start, and end in the future
  const from = parseDate(body.available_from);
  const to = parseDate(body.available_to);
  if (!cleanText(body.available_from)) {
    errors.available_from = 'Available From is required.';
  } else if (!from) {
    errors.available_from = 'Available From is not a valid date and time.';
  }
  if (!cleanText(body.available_to)) {
    errors.available_to = 'Available To is required.';
  } else if (!to) {
    errors.available_to = 'Available To is not a valid date and time.';
  }
  if (from && to) {
    if (to <= from) {
      errors.available_to =
        'Available To must be later than Available From. Please select a valid future time frame.';
    } else if (to <= now) {
      errors.available_to =
        'This time frame has already ended. Please select a valid future time frame.';
    } else {
      value.available_from = from.toISOString();
      value.available_to = to.toISOString();
    }
  }

  return { errors, value };
}

/**
 * Checks the Browse filters sent in the address, e.g.
 * /api/p2p-listings?category=Electronics&maxPrice=200&neededFrom=...&neededTo=...
 * Every filter is optional. Empty values (or category "All") mean "no filter".
 * @returns {{ errors: object, filters: object }}
 */
export function validateListingFilters(query = {}) {
  const errors = {};
  const filters = {};

  const category = cleanText(query.category);
  if (category && category !== 'All') {
    if (CATEGORIES.includes(category)) {
      filters.category = category;
    } else {
      errors.category = `Category must be one of: ${CATEGORIES.join(', ')}.`;
    }
  }

  const maxPriceText = cleanText(query.maxPrice);
  if (maxPriceText) {
    const maxPrice = Number(maxPriceText);
    if (!Number.isFinite(maxPrice) || maxPrice <= 0) {
      errors.maxPrice = 'Maximum price must be a number greater than ₹0.';
    } else {
      filters.maxPrice = maxPrice;
    }
  }

  const neededFromText = cleanText(query.neededFrom);
  const neededToText = cleanText(query.neededTo);
  const neededFrom = parseDate(neededFromText);
  const neededTo = parseDate(neededToText);
  if (neededFromText && !neededFrom) {
    errors.neededFrom = 'Needed From is not a valid date and time.';
  }
  if (neededToText && !neededTo) {
    errors.neededTo = 'Needed To is not a valid date and time.';
  }
  if (neededFrom && neededTo && neededTo <= neededFrom) {
    errors.neededTo = 'Needed To must be later than Needed From.';
  }
  if (!errors.neededFrom && !errors.neededTo) {
    if (neededFrom) filters.neededFrom = neededFrom.toISOString();
    if (neededTo) filters.neededTo = neededTo.toISOString();
  }

  return { errors, filters };
}
