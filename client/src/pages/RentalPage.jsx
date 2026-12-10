import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bookListing, getListing } from '../services/api.js';
import { formatPrice, formatTimeFrame, isoToLocalInput, localInputToIso } from '../utils/format.js';
import { CalendarIcon, UserIcon } from '../components/Icons.jsx';
import usePageTitle from '../utils/usePageTitle.js';
import './FacilityPage.css';

/** Peer rentals (team feedback): one item, its booked times, and a booking request for a time in the lender's window. */
export default function RentalPage() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [status, setStatus] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({ from: '', to: '', note: '' });
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const messageRef = useRef(null);
  usePageTitle(item ? `Rent ${item.item_name}` : 'Rent an item');

  async function load() {
    try {
      setItem(await getListing(id));
      setStatus('ready');
    } catch (problem) {
      setLoadError(problem.message);
      setStatus('error');
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    setMessage(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const starts_at = localInputToIso(form.from);
    const ends_at = localInputToIso(form.to);
    if (!starts_at || !ends_at) {
      setMessage({ kind: 'error', text: 'Choose a start and an end time.' });
      return;
    }
    if (new Date(ends_at) <= new Date(starts_at)) {
      setMessage({ kind: 'error', text: 'End time must be later than start time.' });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      await bookListing(id, { starts_at, ends_at, note: form.note.trim() });
      setMessage({ kind: 'success', text: `Booked · ${formatTimeFrame(starts_at, ends_at)}. Contact the lender to collect it.` });
      setForm({ from: '', to: '', note: '' });
      await load();
    } catch (problem) {
      const detail = problem.details ? Object.values(problem.details)[0] : '';
      setMessage({ kind: 'error', text: detail && detail !== problem.message ? `${problem.message}: ${detail}` : problem.message });
    } finally {
      setBusy(false);
      requestAnimationFrame(() => messageRef.current?.focus());
    }
  }

  if (status === 'loading') {
    return (
      <main className="container page">
        <div className="facility-skeleton" aria-label="Loading" />
      </main>
    );
  }
  if (status === 'error') {
    return (
      <main className="container page">
        <div className="alert alert-error" role="alert">{loadError}</div>
        <Link to="/explore?tab=rentals" className="btn btn-secondary btn-sm">Back to rentals</Link>
      </main>
    );
  }

  const earliest = new Date(Math.max(Date.now(), new Date(item.available_from).getTime())).toISOString();

  return (
    <main className="container page facility">
      <Link to="/explore?tab=rentals" className="facility__back">← Peer rentals</Link>

      <div className="facility__layout">
        <article className="facility__card">
          <img src={item.photo_url} alt={item.item_name} className="rental__img" />
          <div className="facility__body">
            <div className="listing-card__top">
              <span className="tag">{item.category}</span>
              <span className="listing-card__price">{formatPrice(item.price_inr)}</span>
            </div>
            <h1>{item.item_name}</h1>
            <p>{item.info_details}</p>
            <ul className="rental__meta">
              <li><CalendarIcon width={15} height={15} aria-hidden="true" /> Available {formatTimeFrame(item.available_from, item.available_to)}</li>
              <li><UserIcon width={15} height={15} aria-hidden="true" /> {item.contact_details}</li>
            </ul>
          </div>
        </article>

        {item.is_mine ? (
          <div className="facility__form">
            <h2>This is your item</h2>
            <p className="facility__contact">See who booked it under <Link to="/account">My account</Link>.</p>
          </div>
        ) : (
          <form className="facility__form" onSubmit={handleSubmit} noValidate>
            <h2>Book this item</h2>
            <div className="facility__row rental__dates">
              <label className="facility__field">
                <span>From</span>
                <input type="datetime-local" min={isoToLocalInput(earliest)} max={isoToLocalInput(item.available_to)} value={form.from} onChange={(e) => update('from', e.target.value)} />
              </label>
              <label className="facility__field">
                <span>Until</span>
                <input type="datetime-local" min={form.from || isoToLocalInput(earliest)} max={isoToLocalInput(item.available_to)} value={form.to} onChange={(e) => update('to', e.target.value)} />
              </label>
            </div>
            <label className="facility__field">
              <span>Note to lender (optional)</span>
              <input type="text" maxLength={120} placeholder="e.g. Pick-up at the main gate" value={form.note} onChange={(e) => update('note', e.target.value)} />
            </label>

            <div aria-live="polite">
              {message && (
                <div
                  className={`alert ${message.kind === 'success' ? 'alert-success' : 'alert-error'}`}
                  role={message.kind === 'error' ? 'alert' : 'status'}
                  tabIndex={-1}
                  ref={messageRef}
                >
                  {message.text}
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary facility__submit" disabled={busy}>
              {busy ? 'Booking…' : `Book · ${formatPrice(item.price_inr)}`}
            </button>
            <p className="rental__pay">Pay the lender directly when you collect the item.</p>

            {item.booked.length > 0 && (
              <div className="rental__booked">
                <h3>Already booked</h3>
                <ul>
                  {item.booked.map((b) => (
                    <li key={b.starts_at}>
                      {formatTimeFrame(b.starts_at, b.ends_at)}
                      {b.mine && <span className="rental__mine">You</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </form>
        )}
      </div>
    </main>
  );
}
