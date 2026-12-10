import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelBooking, cancelRentalBooking, getMyBookings } from '../services/api.js';
import { formatPrice, formatTimeFrame } from '../utils/format.js';
import FacilityArt from './FacilityArt.jsx';

/** My facility bookings (free) and the peer rentals I booked, with Cancel for upcoming ones. */
export default function MyBookings() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    getMyBookings()
      .then(({ facilities, rentals }) => {
        if (!active) return;
        const all = [
          ...facilities.map((b) => ({ ...b, kind: 'facility', name: b.asset.name })),
          ...rentals.map((b) => ({ ...b, kind: 'rental', name: b.listing.item_name })),
        ].sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));
        setItems(all);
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

  async function handleCancel(booking) {
    if (!window.confirm(`Cancel your booking of ${booking.name}?`)) return;
    setBusyId(booking.id);
    setError('');
    setNotice('');
    try {
      await (booking.kind === 'rental' ? cancelRentalBooking(booking.id) : cancelBooking(booking.id));
      setItems((current) => current.filter((b) => b.id !== booking.id));
      setNotice(`Booking of ${booking.name} cancelled.`);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusyId(null);
    }
  }

  const now = Date.now();

  return (
    <section className="account__section" aria-labelledby="bookings-title">
      <div className="account__section-head">
        <h2 id="bookings-title">My bookings</h2>
        <Link to="/explore" className="btn btn-secondary btn-sm">Book something</Link>
      </div>
      <div aria-live="polite">
        {notice && <div className="alert alert-success">{notice}</div>}
        {error && <div className="alert alert-error" role="alert">{error}</div>}
      </div>
      {status === 'loading' && <p className="my-listings__muted">Loading…</p>}
      {status === 'ready' && items.length === 0 && <p className="my-listings__muted">No bookings yet.</p>}
      {items.length > 0 && (
        <ul className="bookings">
          {items.map((b) => {
            const past = new Date(b.ends_at).getTime() <= now;
            const chairs = [b.vip_chairs ? `${b.vip_chairs} VIP chairs` : '', b.common_chairs ? `${b.common_chairs} chairs` : ''].filter(Boolean);
            return (
              <li key={`${b.kind}-${b.id}`} className="bookings__item">
                {b.kind === 'facility' ? (
                  <FacilityArt name={b.asset.name} category={b.asset.category} />
                ) : (
                  <img src={b.listing.photo_url} alt="" className="bookings__img" />
                )}
                <div className="bookings__info">
                  <strong>{b.name}</strong>
                  <span>{formatTimeFrame(b.starts_at, b.ends_at)}</span>
                  <span className="bookings__sub">
                    {b.kind === 'facility' ? 'Free' : `${formatPrice(b.listing.price_inr)} · ${b.listing.contact_details}`}
                    {chairs.length ? ` · ${chairs.join(', ')}` : ''}
                    {b.purpose ? ` · ${b.purpose}` : ''}
                    {b.note ? ` · ${b.note}` : ''}
                    {past ? ' · Finished' : ''}
                  </span>
                </div>
                {!past && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm my-listings__remove"
                    onClick={() => handleCancel(b)}
                    disabled={busyId === b.id}
                  >
                    {busyId === b.id ? 'Cancelling…' : 'Cancel'}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
