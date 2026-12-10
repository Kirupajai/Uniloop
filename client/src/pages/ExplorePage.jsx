import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import usePageTitle from '../utils/usePageTitle.js';
import FacilitiesPanel from '../components/FacilitiesPanel.jsx';
import BrowsePage from './BrowsePage.jsx';
import './ExplorePage.css';

const TABS = [
  { id: 'facilities', label: 'Campus facilities', note: 'Free' },
  { id: 'rentals', label: 'Peer rentals', note: 'Paid' },
];

/** Spec 005: signed-in home. Campus facilities (Track B, free) and peer rentals (Track A, paid). */
export default function ExplorePage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'rentals' ? 'rentals' : 'facilities';
  usePageTitle(tab === 'rentals' ? 'Peer rentals' : 'Campus facilities');

  return (
    <main className="container page">
      <h1 className="explore__greeting">Hi {user.name.split(' ')[0]}, what do you need today?</h1>

      <div className="explore-tabs" role="tablist" aria-label="What to explore">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            className={`explore-tabs__tab${tab === t.id ? ' explore-tabs__tab--active' : ''}`}
            onClick={() => setParams(t.id === 'facilities' ? {} : { tab: t.id }, { replace: true })}
          >
            {t.label}
            <span className="explore-tabs__note">{t.note}</span>
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'facilities' ? <FacilitiesPanel /> : <BrowsePage />}
      </div>
    </main>
  );
}
