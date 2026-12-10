import { CATEGORIES } from '../utils/format.js';
import './FilterBar.css';

/**
 * Category chips (styled like the Figma "All resources / Spaces / Equipment" chips)
 * plus maximum price and the date/time window the renter needs (US-02).
 */
export default function FilterBar({ filters, onChange, onClear, error }) {
  const hasFilters =
    filters.category !== 'All' || filters.maxPrice || filters.neededFrom || filters.neededTo;

  return (
    <section className="filters" aria-label="Filters">
      <div className="filters__chips" role="group" aria-label="Category">
        {['All', ...CATEGORIES].map((category) => (
          <button
            key={category}
            type="button"
            className={`chip${filters.category === category ? ' chip--active' : ''}`}
            aria-pressed={filters.category === category}
            onClick={() => onChange({ category })}
          >
            {category === 'All' ? 'All items' : category}
          </button>
        ))}
      </div>

      <div className="filters__fields">
        <label className="filters__field">
          <span>Max price (₹)</span>
          <input
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            placeholder="Any"
            value={filters.maxPrice}
            onChange={(event) => onChange({ maxPrice: event.target.value })}
          />
        </label>
        <label className="filters__field">
          <span>Needed from</span>
          <input
            type="datetime-local"
            value={filters.neededFrom}
            onChange={(event) => onChange({ neededFrom: event.target.value })}
          />
        </label>
        <label className="filters__field">
          <span>Needed until</span>
          <input
            type="datetime-local"
            value={filters.neededTo}
            min={filters.neededFrom || undefined}
            onChange={(event) => onChange({ neededTo: event.target.value })}
          />
        </label>
        {hasFilters && (
          <button type="button" className="btn-link filters__clear" onClick={onClear}>
            Clear filters
          </button>
        )}
      </div>

      {error && (
        <p className="filters__error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
