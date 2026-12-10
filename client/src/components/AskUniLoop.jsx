import { useState } from 'react';
import { askUniLoop } from '../services/api.js';
import { SearchIcon, SparkleIcon } from './Icons.jsx';
import './AskUniLoop.css';

const MAX_LENGTH = 300;

/**
 * "Ask UniLoop" AI search box (T-303, US-09) — sits where the Figma search bar is.
 * Sends the plain-language request to the backend and hands the answer to the page.
 */
export default function AskUniLoop({ onResult }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const text = query.trim();
    if (!text) {
      setError('Please type what you are looking for.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      onResult(await askUniLoop(text));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="ask" onSubmit={handleSubmit} role="search">
      <label htmlFor="ask-input" className="visually-hidden">
        Ask UniLoop what you need
      </label>
      <div className="ask__bar">
        <SearchIcon className="ask__icon" />
        <input
          id="ask-input"
          className="ask__input"
          type="text"
          value={query}
          maxLength={MAX_LENGTH}
          placeholder='Ask UniLoop, e.g. "tripod this Saturday under ₹200"'
          onChange={(event) => setQuery(event.target.value)}
          aria-describedby="ask-hint"
        />
        <span className="ask__badge" title="AI-powered search">
          <SparkleIcon width={14} height={14} /> AI
        </span>
        <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
          {loading ? 'Searching…' : 'Search'}
        </button>
      </div>
      {error ? (
        <p className="ask__error" role="alert">
          {error}
        </p>
      ) : (
        <p id="ask-hint" className="ask__hint">
          Describe the item, when you need it and your budget. Never type phone numbers here.
        </p>
      )}
    </form>
  );
}
