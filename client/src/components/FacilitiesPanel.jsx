import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { getFacilities } from '../services/api.js';
import { FACILITY_CATEGORIES } from '../utils/format.js';
import { CalendarIcon, SearchIcon, UserIcon } from './Icons.jsx';
import './ListingCard.css';
import './FilterBar.css';
import '../pages/BrowsePage.css';
import './FacilitiesPanel.css';

/** Spec 005: the college catalogue (Track B, ₹0). Restricted rooms and other hostels' laundry never arrive here. */
export default function FacilitiesPanel() {
  const { user } = useAuth();
  const [facilities, setFacilities] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setStatus('loading');
    getFacilities()
      .then((data) => {
        if (!active) return;
        setFacilities(data);
        setStatus('ready');
      })
      .catch((problem) => {
        if (!active) return;
        setError(problem.message);
        setStatus('error');
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const shown = useMemo(() => {
    const words = search.trim().toLowerCase();
    return facilities.filter(
      (f) =>
        (category === 'All' || f.category === category) &&
        (!words || `${f.name} ${f.info_details}`.toLowerCase().includes(words))
    );
  }, [facilities, category, search]);

  const counts = useMemo(() => {
    const c = {};
    facilities.forEach((f) => {
      c[f.category] = (c[f.category] || 0) + 1;
    });
    return c;
  }, [facilities]);

  return (
    <section className="facilities" aria-labelledby="facilities-title">
      <div className="browse__heading">
        <div>
          <h2 id="facilities-title">Campus facilities</h2>
          <p>College spaces and hostel appliances you can book for free (₹0). Pick one to see open times.</p>
        </div>
        {status === 'ready' && <span className="browse__count">{shown.length} shown</span>}
      </div>

      <label className="facilities__search">
        <SearchIcon width={18} height={18} aria-hidden="true" />
        <span className="visually-hidden">Search facilities</span>
        <input
          type="search"
          placeholder="Search, e.g. “Computer Lab” or “Seminar”"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>

      <div className="filters__chips facilities__chips" role="group" aria-label="Facility type">
        {['All', ...FACILITY_CATEGORIES].map((c) => (
          <button
            key={c}
            type="button"
            className={`chip${category === c ? ' chip--active' : ''}`}
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {c === 'All' ? 'All facilities' : c}
            {c !== 'All' && counts[c] ? ` (${counts[c]})` : ''}
          </button>
        ))}
      </div>

      {category === 'Hostel Appliances' && !user.hostel && status === 'ready' && (
        <p className="alert facilities__info">
          Hostel laundry is only for hostel residents. Your account is set to “Not in a hostel”.
        </p>
      )}
      {category === 'Hostel Appliances' && user.hostel && (
        <p className="alert facilities__info">Showing laundry for your hostel only: {user.hostel}.</p>
      )}

      {status === 'loading' && <p className="facilities__muted">Loading campus facilities…</p>}
      {status === 'error' && (
        <div className="alert alert-error browse__error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReloadKey((k) => k + 1)}>
            Try again
          </button>
        </div>
      )}
      {status === 'ready' && shown.length === 0 && (
        <p className="facilities__muted">No facilities match. Try another type or search word.</p>
      )}

      {status === 'ready' && shown.length > 0 && (
        <div className="listing-grid">
          {shown.map((f) => (
            <article key={f.id} className="listing-card">
              <div className="listing-card__media">
                <img src={f.photo_url} alt="" loading="lazy" />
              </div>
              <div className="listing-card__body">
                <div className="listing-card__top">
                  <span className="tag">{f.category}</span>
                  <span className="facility-free">₹0 · Free</span>
                </div>
                <h3 className="listing-card__title">{f.name}</h3>
                <p className="listing-card__details">{f.info_details}</p>
                <dl className="listing-card__meta">
                  <div className="listing-card__row">
                    <dt>
                      <CalendarIcon width={15} height={15} />
                      <span className="visually-hidden">Bookable</span>
                    </dt>
                    <dd>{f.category === 'Hostel Appliances' ? '1-hour slots' : 'Book by time slot'}</dd>
                  </div>
                  <div className="listing-card__row">
                    <dt>
                      <UserIcon width={15} height={15} />
                      <span className="visually-hidden">Contact</span>
                    </dt>
                    <dd>{f.contact_details}</dd>
                  </div>
                </dl>
                <div className="listing-card__actions">
                  <Link to={`/facilities/${f.id}`} className="btn btn-primary btn-sm facilities__book">
                    See times &amp; book
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
