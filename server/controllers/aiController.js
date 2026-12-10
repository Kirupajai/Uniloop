// "Ask UniLoop" AI search (T-302, US-09).
// Flow: check request → remove personal data → AI turns words into filters →
// check filters → search the real database. Any AI problem → keyword fallback.
import { askGeminiForFilters } from '../services/gemini.js';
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
