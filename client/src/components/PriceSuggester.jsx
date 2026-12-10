import { useState } from 'react';
import { suggestPrice } from '../services/api.js';
import { SparkleIcon } from './Icons.jsx';
import './PriceSuggester.css';

const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;

/**
 * US-11 "Suggest a price" (Deliverable 6, Guardrail 2).
 * The AI only suggests; the lender must press "Use" or type their own price.
 */
export default function PriceSuggester({ itemName, category, details, onUse }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const ready = itemName.trim() !== '' && category !== '';

  async function handleSuggest() {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      setResult(await suggestPrice({ item_name: itemName.trim(), category, info_details: details.trim() }));
    } catch (problem) {
      setError(problem.message);
    } finally {
      setLoading(false);
    }
  }

  const middle = result?.mode === 'ai' ? Math.round((result.low + result.high) / 20) * 10 : null;

  return (
    <div className="price-ai">
      <button type="button" className="btn btn-secondary btn-sm price-ai__button" onClick={handleSuggest} disabled={!ready || loading}>
        <SparkleIcon width={14} height={14} />
        {loading ? 'Thinking…' : 'Suggest a price'}
      </button>
      {!ready && <p className="price-ai__hint">Add the item name and category to get an AI price suggestion.</p>}

      <div aria-live="polite">
        {result?.mode === 'ai' && (
          <div className="price-ai__card">
            <span className="price-ai__label">
              <SparkleIcon width={12} height={12} /> {result.label}
            </span>
            <p className="price-ai__range">
              {result.low === result.high ? rupees(result.low) : `${rupees(result.low)} – ${rupees(result.high)}`}{' '}
              <span>{result.unit}</span>
            </p>
            {result.clamped && (
              <p className="price-ai__note">
                Kept within UniLoop&apos;s safe range of {rupees(result.band.min)} – {rupees(result.band.max)} per day.
              </p>
            )}
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onUse(String(middle))}>
              Use {rupees(middle)}
            </button>
          </div>
        )}
        {(result?.mode === 'fallback' || result?.mode === 'off_topic') && (
          <p className="price-ai__message">{result.message}</p>
        )}
        {error && <p className="price-ai__message price-ai__message--error">{error}</p>}
      </div>
    </div>
  );
}
