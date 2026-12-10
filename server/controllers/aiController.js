// "Ask UniLoop" AI search (T-302, US-09).
// Flow: check request → remove personal data → AI turns words into filters →
// check filters → search the real database. Any AI problem → keyword fallback.
import { askGeminiForFilters, askGeminiForPrice } from '../services/gemini.js';
import { searchListings, keywordSearch } from '../services/listingSearch.js';
import { validateListingFilters, CATEGORIES } from '../validation/listing.js';
import {
  isAiEnabled,
  checkQuery,
  redactPersonalData,
  aiAnswerToFilterInput,
  describeFilters,
  extractKeywords,
  OFF_TOPIC_MESSAGE,
  FALLBACK_MESSAGE,
  PRICE_BAND,
  PRICE_LABEL,
  PRICE_FALLBACK_MESSAGE,
  PRICE_OFF_TOPIC_MESSAGE,
  clampPriceRange,
} from '../services/aiGuardrails.js';

async function fallbackSearch(res, text) {
  const keywords = extractKeywords(text);
  const listings = await keywordSearch(keywords);
  return res.json({ mode: 'fallback', message: FALLBACK_MESSAGE, filters: {}, keywords, listings });
}

/** POST /api/ai/search  body: { query: "tripod this Saturday under 200" } */
export async function aiSearch(req, res) {
  const query = req.body?.query;

  // G6: length check
  const problem = checkQuery(query);
  if (problem) {
    return res.status(400).json({ error: problem, details: { query: problem } });
  }

  // G3: privacy — personal data is removed before anything else happens
  const safeText = redactPersonalData(query.trim());

  // G5: kill switch
  if (!isAiEnabled()) {
    return fallbackSearch(res, safeText);
  }

  let answer;
  try {
    answer = await askGeminiForFilters(safeText);
  } catch (error) {
    // G5: AI down, slow or confused → the page still works
    console.error('AI search failed, using keyword fallback:', error.message);
    return fallbackSearch(res, safeText);
  }

  // G4: off-topic requests get a polite refusal, and no search is run
  if (!answer.on_topic) {
    return res.json({ mode: 'off_topic', message: OFF_TOPIC_MESSAGE, filters: {}, listings: [] });
  }

  // G2: the AI's filters go through the same checks as the Browse filter bar;
  // invalid parts are simply dropped. G1: results come only from the database.
  const { filters } = validateListingFilters(aiAnswerToFilterInput(answer));
  const listings = await searchListings(filters);

  return res.json({ mode: 'ai', message: describeFilters(filters), filters, listings });
}

/**
 * POST /api/ai/suggest-price  (US-11, Deliverable 6)
 * body: { item_name, category, info_details }
 * Only these three non-personal fields are read. The answer is always clamped to
 * ₹50–₹2,000/day and labelled "AI Suggestion"; the lender types or accepts the final price.
 */
export async function suggestPrice(req, res) {
  const itemName = typeof req.body?.item_name === 'string' ? req.body.item_name.trim() : '';
  const category = typeof req.body?.category === 'string' ? req.body.category : '';
  const details = typeof req.body?.info_details === 'string' ? req.body.info_details.trim() : '';

  const problems = {};
  if (!itemName) problems.item_name = 'Add the item name first.';
  else if (itemName.length > 100) problems.item_name = 'Item Name must be 100 characters or fewer.';
  if (!CATEGORIES.includes(category)) problems.category = 'Choose a category first.';
  if (details.length > 1000) problems.info_details = 'Information Details must be 1000 characters or fewer.';
  if (Object.keys(problems).length > 0) {
    return res.status(400).json({ error: 'Add the item name and category to get a price suggestion.', details: problems });
  }

  // Kill switch: the lender simply types their own price.
  if (!isAiEnabled()) {
    return res.json({ mode: 'fallback', message: PRICE_FALLBACK_MESSAGE });
  }

  let answer;
  try {
    answer = await askGeminiForPrice({
      itemName: redactPersonalData(itemName),
      category,
      details: redactPersonalData(details),
    });
  } catch (error) {
    console.error('AI price suggestion failed:', error.message);
    return res.json({ mode: 'fallback', message: PRICE_FALLBACK_MESSAGE });
  }

  if (!answer.on_topic) {
    return res.json({ mode: 'off_topic', message: PRICE_OFF_TOPIC_MESSAGE });
  }

  const range = clampPriceRange(answer.low, answer.high);
  if (!range) {
    return res.json({ mode: 'fallback', message: PRICE_FALLBACK_MESSAGE });
  }

  return res.json({
    mode: 'ai',
    label: PRICE_LABEL,
    unit: 'per day',
    low: range.low,
    high: range.high,
    clamped: range.clamped,
    band: PRICE_BAND,
  });
}
