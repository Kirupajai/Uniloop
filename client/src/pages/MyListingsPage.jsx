import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { getMyListings, removeListing } from '../services/api.js';
import ListingCard from '../components/ListingCard.jsx';
import { formatTimeFrame } from '../utils/format.js';
import MyBookings from '../components/MyBookings.jsx';
import usePageTitle from '../utils/usePageTitle.js';
import './MyListingsPage.css';

/** US-12: the signed-in member's own listings, with Remove. */
export default function MyListingsPage() {
  usePageTitle('My account');
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    let active = true;
    getMyListings()
      .then((data) => {
        if (!active) return;
        setListings(data);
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
  }, []);

  async function handleRemove(listing) {
    if (!window.confirm(`Remove "${listing.item_name}"? It will disappear from UniLoop and cannot be undone.`)) return;
    setRemovingId(listing.id);
    setNotice('');
    setError('');
    try {
      await removeListing(listing.id);
      setListings((current) => current.filter((item) => item.id !== listing.id));
      setNotice(`"${listing.item_name}" was removed.`);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setRemovingId(null);
    }
  }

  const now = Date.now();

  return (
    <main className="container page">
      <header className="my-listings__header">
        <div>
          <p className="my-listings__eyebrow">Account</p>
          <h1>My account</h1>
          <p className="my-listings__who">
            Signed in as <strong>{user.name}</strong> ({user.email}) · {user.role || 'Campus member'} · {user.hostel || 'Not in a hostel'}
          </p>
        </div>
      </header>

      <MyBookings />

      <div className="account__section-head">
        <h2>My listings</h2>
        <Link to="/list" className="btn btn-primary btn-sm">
          List an item
        </Link>
      </div>

      <div aria-live="polite">
        {notice && <div className="alert alert-success">{notice}</div>}
        {error && <div className="alert alert-error" role="alert">{error}</div>}
      </div>

      {status === 'loading' && <p className="my-listings__muted">Loading your listings…</p>}

      {status === 'ready' && listings.length === 0 && (
        <div className="my-listings__empty">
          <p>You haven&apos;t listed anything yet.</p>
          <Link to="/list" className="btn btn-primary btn-sm">
            List your first item
          </Link>
        </div>
      )}

      {listings.length > 0 && (
        <div className="listing-grid my-listings__grid">
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              badge={new Date(listing.available_to).getTime() <= now ? 'Ended' : null}
            >
              {listing.bookings?.length > 0 && (
                <div className="lender-bookings">
                  <strong>Booked by</strong>
                  <ul>
                    {listing.bookings.map((b) => (
                      <li key={b.id}>
                        {b.renter.name} · {formatTimeFrame(b.starts_at, b.ends_at)}
                        {b.renter.email && <> · <a href={`mailto:${b.renter.email}`}>{b.renter.email}</a></>}
                        {b.note ? ` · “${b.note}”` : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm my-listings__remove"
                onClick={() => handleRemove(listing)}
                disabled={removingId === listing.id}
              >
                {removingId === listing.id ? 'Removing…' : 'Remove'}
              </button>
            </ListingCard>
          ))}
        </div>
      )}
    </main>
  );
}
