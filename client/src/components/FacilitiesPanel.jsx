import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { getFacilities } from '../services/api.js';
import { FACILITY_CATEGORIES } from '../utils/format.js';
import FacilityArt from './FacilityArt.jsx';
import { SearchIcon } from './Icons.jsx';
import './FilterBar.css';
import './FacilitiesPanel.css';

/** Spec 005: college facilities (₹0), grouped by type as compact rows. */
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

  const groups = useMemo(() => {
    const words = search.trim().toLowerCase();
    return FACILITY_CATEGORIES.filter((c) => category === 'All' || c === category)
      .map((c) => ({
        category: c,
        items: facilities.filter((f) => f.category === c && (!words || f.name.toLowerCase().includes(words))),
      }))
      .filter((g) => g.items.length > 0);
  }, [facilities, category, search]);

  return (
    <section className="facilities" aria-label="Campus facilities">
      <label className="facilities__search">
        <SearchIcon width={18} height={18} aria-hidden="true" />
        <span className="visually-hidden">Search facilities</span>
        <input type="search" placeholder="Search facilities" value={search} onChange={(e) => setSearch(e.target.value)} />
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
            {c === 'All' ? 'All' : c}
          </button>
        ))}
      </div>

      {status === 'loading' && (
        <div className="facility-rows" aria-label="Loading facilities">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="facility-row facility-row--skeleton" aria-hidden="true" />
          ))}
        </div>
      )}
      {status === 'error' && (
        <div className="alert alert-error browse__error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReloadKey((k) => k + 1)}>
            Try again
          </button>
        </div>
      )}
      {status === 'ready' && groups.length === 0 && (
        <p className="facilities__muted">
          {category === 'Hostel Appliances' && !user.hostel ? 'Hostel appliances are only for hostel residents.' : 'No facilities match.'}
        </p>
      )}

      {status === 'ready' &&
        groups.map((group) => (
          <div key={group.category} className="facility-group">
            <h2 className="facility-group__title">
              {group.category === 'Hostel Appliances' && user.hostel ? `${user.hostel} appliances` : group.category}
              <span>{group.items.length}</span>
            </h2>
            <ul className="facility-rows">
              {group.items.map((f) => (
                <li key={f.id}>
                  <Link to={`/facilities/${f.id}`} className="facility-row">
                    <FacilityArt name={f.name} category={f.category} />
                    <span className="facility-row__name">{f.name}</span>
                    <span className="facility-row__free">Free</span>
                    <span className="facility-row__go" aria-hidden="true">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
    </section>
  );
}
