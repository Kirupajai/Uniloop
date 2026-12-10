import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AskUniLoop from '../components/AskUniLoop.jsx';
import FilterBar from '../components/FilterBar.jsx';
import ListingCard from '../components/ListingCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { SparkleIcon } from '../components/Icons.jsx';
import { getListings } from '../services/api.js';
import { isoToLocalInput, localInputToIso } from '../utils/format.js';
import './BrowsePage.css';

const NO_FILTERS = { category: 'All', maxPrice: '', neededFrom: '', neededTo: '' };

// Problems we can spot before asking the server.
function findFilterError(filters) {
  if (filters.maxPrice !== '' && !(Number(filters.maxPrice) > 0)) {
    return 'Max price must be more than ₹0.';
  }
  if (filters.neededFrom && filters.neededTo && new Date(filters.neededTo) <= new Date(filters.neededFrom)) {
    return '"Needed until" must be later than "Needed from".';
  }
  return '';
}

/** Browse & Filter page (T-202, US-02) with the "Ask UniLoop" AI search (T-303, US-09). */
export default function BrowsePage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [filters, setFilters] = useState(NO_FILTERS);
  const [listings, setListings] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [aiNotice, setAiNotice] = useState(null); // { mode, message }
  const [published] = useState(location.state?.published || '');
  const skipNextFetch = useRef(false); // true when the AI already gave us the results

  const filterError = findFilterError(filters);

  // Forget the "published" message so a page refresh doesn't show it again.
  useEffect(() => {
    if (location.state?.published) navigate('.', { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load listings whenever the filters change (short pause so typing a price doesn't spam the server).
  useEffect(() => {
    if (filterError) return undefined;
    if (skipNextFetch.current) {
      skipNextFetch.current = false;
      return undefined;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setStatus('loading');
      try {
        const data = await getListings({
          category: filters.category === 'All' ? '' : filters.category,
          maxPrice: filters.maxPrice,
          neededFrom: localInputToIso(filters.neededFrom),
          neededTo: localInputToIso(filters.neededTo),
        });
        if (!cancelled) {
          setListings(data);
          setStatus('ready');
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error.message);
          setStatus('error');
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filters, filterError, reloadKey]);

  function changeFilters(patch) {
    setAiNotice(null);
    setFilters((current) => ({ ...current, ...patch }));
  }

  function clearFilters() {
    setAiNotice(null);
    setFilters(NO_FILTERS);
  }

  // Answer from "Ask UniLoop": show the AI's filters in the filter bar so people can adjust them.
  function handleAiResult(result) {
    setAiNotice({ mode: result.mode, message: result.message });
    if (result.mode === 'off_topic') return; // keep what is on screen

    const f = result.filters || {};
    skipNextFetch.current = true;
    setFilters({
      category: f.category || 'All',
      maxPrice: f.maxPrice ? String(f.maxPrice) : '',
      neededFrom: isoToLocalInput(f.neededFrom),
      neededTo: isoToLocalInput(f.neededTo),
    });
    setListings(result.listings);
    setStatus('ready');
  }

  return (
    <div className="browse">

      {published && (
        <p className="alert alert-success browse__published" role="status">
          “{published}” is now live. Thanks for sharing!
        </p>
      )}

      <AskUniLoop onResult={handleAiResult} />

      {aiNotice && (
        <div className={`ai-notice ai-notice--${aiNotice.mode}`} role="status">
          {aiNotice.mode === 'ai' && (
            <>
              <span className="ai-notice__label">
                <SparkleIcon width={14} height={14} /> AI Suggestion
              </span>
              <span className="ai-notice__text">{aiNotice.message}</span>
              <span className="ai-notice__hint">You can adjust the filters below.</span>
            </>
          )}
          {aiNotice.mode !== 'ai' && <span className="ai-notice__text">{aiNotice.message}</span>}
        </div>
      )}

      <FilterBar filters={filters} onChange={changeFilters} onClear={clearFilters} error={filterError} />

      <section className="browse__results" aria-labelledby="results-title" aria-busy={status === 'loading'}>
        <div className="browse__heading">
          <div>
            <h2 id="results-title">Peer rentals</h2>
            <p>Pay the lender directly.</p>
          </div>
          {status === 'ready' && listings.length > 0 && (
            <span className="browse__count">
              {listings.length} {listings.length === 1 ? 'item' : 'items'}
            </span>
          )}
        </div>

        {status === 'loading' && (
          <div className="listing-grid" aria-label="Loading items">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="listing-card listing-card--skeleton" aria-hidden="true">
                <div className="listing-card__media" />
                <div className="listing-card__body">
                  <div className="skeleton-line" style={{ width: '40%' }} />
                  <div className="skeleton-line" style={{ width: '80%' }} />
                  <div className="skeleton-line" style={{ width: '60%' }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {status === 'error' && (
          <div className="alert alert-error browse__error" role="alert">
            <span>{loadError}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReloadKey((k) => k + 1)}>
              Try again
            </button>
          </div>
        )}

        {status === 'ready' && listings.length === 0 && <EmptyState />}

        {status === 'ready' && listings.length > 0 && (
          <div className="listing-grid">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing}>
                <Link to={`/rentals/${listing.id}`} className="btn btn-primary btn-sm listing-card__book">
                  Book
                </Link>
              </ListingCard>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
