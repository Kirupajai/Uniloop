import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelBooking, getMyBookings } from '../services/api.js';
import { formatTimeFrame } from '../utils/format.js';

/** Spec 005: my facility bookings (₹0), with Cancel for upcoming ones. */
export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    getMyBookings()
      .then((data) => {
        if (!active) return;
        setBookings(data);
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
    if (!window.confirm(`Cancel your booking of ${booking.asset.name}?`)) return;
    setBusyId(booking.id);
    setError('');
    setNotice('');
    try {
      await cancelBooking(booking.id);
      setBookings((current) => current.filter((b) => b.id !== booking.id));
      setNotice(`Your booking of ${booking.asset.name} was cancelled.`);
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
        <Link to="/explore" className="btn btn-secondary btn-sm">Book a facility</Link>
      </div>
      <div aria-live="polite">
        {notice && <div className="alert alert-success">{notice}</div>}
        {error && <div className="alert alert-error" role="alert">{error}</div>}
      </div>
      {status === 'loading' && <p className="my-listings__muted">Loading your bookings…</p>}
      {status === 'ready' && bookings.length === 0 && (
        <p className="my-listings__muted">No bookings yet. Classrooms, labs, courts and your hostel laundry are free to book.</p>
      )}
      {bookings.length > 0 && (
        <ul className="bookings">
          {bookings.map((b) => {
            const past = new Date(b.ends_at).getTime() <= now;
            return (
              <li key={b.id} className="bookings__item">
                <img src={b.asset.photo_url} alt="" className="bookings__img" />
                <div className="bookings__info">
                  <strong>{b.asset.name}</strong>
                  <span>{formatTimeFrame(b.starts_at, b.ends_at)}</span>
                  <span className="bookings__sub">
                    {b.asset.category} · ₹0 Free{b.purpose ? ` · ${b.purpose}` : ''}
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
