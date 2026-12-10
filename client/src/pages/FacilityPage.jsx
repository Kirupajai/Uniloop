import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bookFacility, getFacility } from '../services/api.js';
import { formatTimeFrame } from '../utils/format.js';
import { CalendarIcon, UserIcon } from '../components/Icons.jsx';
import './FacilityPage.css';

const pad = (n) => String(n).padStart(2, '0');
const toDateInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const HOURS = Array.from({ length: 15 }, (_, i) => 7 + i); // 7 am … 9 pm starts

function hourLabel(h) {
  const suffix = h >= 12 ? 'pm' : 'am';
  return `${((h + 11) % 12) + 1}:00 ${suffix}`;
}

/** Spec 005 (US-04 / US-05): one facility, its booked times, and the ₹0 booking form. */
export default function FacilityPage() {
  const { id } = useParams();
  const [facility, setFacility] = useState(null);
  const [status, setStatus] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState({ date: toDateInput(new Date()), start: '', end: '', purpose: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null); // { kind: 'success'|'error', text }
  const [busy, setBusy] = useState(false);
  const messageRef = useRef(null);

  const isLaundry = facility?.category === 'Hostel Appliances';

  async function load() {
    try {
      setFacility(await getFacility(id));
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
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (field === 'start' && value !== '' && (isLaundry || next.end === '' || Number(next.end) <= Number(value))) {
        next.end = String(Number(value) + 1);
      }
      return next;
    });
    setErrors({});
    setMessage(null);
  }

  function slotTimes() {
    const [y, m, d] = form.date.split('-').map(Number);
    return {
      starts_at: new Date(y, m - 1, d, Number(form.start)).toISOString(),
      ends_at: new Date(y, m - 1, d, Number(form.end)).toISOString(),
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = {};
    if (!form.date) found.date = 'Choose a date.';
    if (form.start === '') found.start = 'Choose a start time.';
    if (form.end === '') found.end = 'Choose an end time.';
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }

    setBusy(true);
    setMessage(null);
    try {
      const times = slotTimes();
      await bookFacility(id, { ...times, purpose: form.purpose.trim() });
      setMessage({ kind: 'success', text: `Booked! ${facility.name}, ${formatTimeFrame(times.starts_at, times.ends_at)}. Price: ₹0 (Free).` });
      setForm((current) => ({ ...current, start: '', end: '', purpose: '' }));
      await load();
    } catch (problem) {
      const detail = problem.details ? Object.values(problem.details)[0] : '';
      setMessage({ kind: 'error', text: detail && detail !== problem.message ? `${problem.message}: ${detail}` : problem.message });
    } finally {
      setBusy(false);
      requestAnimationFrame(() => messageRef.current?.focus());
    }
  }

  if (status === 'loading') return <main className="container page"><p>Loading…</p></main>;
  if (status === 'error') {
    return (
      <main className="container page">
        <div className="alert alert-error" role="alert">{loadError}</div>
        <Link to="/explore" className="btn btn-secondary btn-sm">Back to facilities</Link>
      </main>
    );
  }

  const today = toDateInput(new Date());
  const endOptions = isLaundry
    ? form.start === '' ? [] : [Number(form.start) + 1]
    : HOURS.map((h) => h + 1).filter((h) => form.start === '' || (h > Number(form.start) && h <= Number(form.start) + 12));
  const dayBookings = facility.booked.filter((b) => toDateInput(new Date(b.starts_at)) === form.date);

  return (
    <main className="container page facility">
      <Link to="/explore" className="facility__back">← All facilities</Link>

      <div className="facility__layout">
        <article className="facility__card">
          <img src={facility.photo_url} alt="" className="facility__img" />
          <div className="facility__body">
            <div className="listing-card__top">
              <span className="tag">{facility.category}</span>
              <span className="facility-free">₹0 · Free</span>
            </div>
            <h1>{facility.name}</h1>
            <p>{facility.info_details}</p>
            <dl className="facility__meta">
              <div>
                <dt><CalendarIcon width={15} height={15} /> Bookable period</dt>
                <dd>{formatTimeFrame(facility.available_from, facility.available_to)}</dd>
              </div>
              <div>
                <dt><UserIcon width={15} height={15} /> Contact</dt>
                <dd>{facility.contact_details}</dd>
              </div>
            </dl>
          </div>
        </article>

        <form className="facility__form" onSubmit={handleSubmit} noValidate>
          <h2>Book a slot</h2>
          <p className="facility__hint">
            {isLaundry ? 'Laundry slots are exactly 1 hour.' : 'Choose a date and a time between 30 minutes and 12 hours.'}
          </p>

          <div aria-live="polite">
            {message && (
              <div
                className={`alert ${message.kind === 'success' ? 'alert-success' : 'alert-error'}`}
                role={message.kind === 'error' ? 'alert' : 'status'}
                tabIndex={-1}
                ref={messageRef}
              >
                {message.text}
                {message.kind === 'success' && (
                  <> <Link to="/account">See my bookings</Link></>
                )}
              </div>
            )}
          </div>

          <label className="facility__field">
            <span>Date</span>
            <input type="date" min={today} value={form.date} onChange={(e) => update('date', e.target.value)} aria-invalid={Boolean(errors.date)} />
          </label>
          <div className="facility__row">
            <label className="facility__field">
              <span>Start</span>
              <select value={form.start} onChange={(e) => update('start', e.target.value)} aria-invalid={Boolean(errors.start)}>
                <option value="">Choose</option>
                {HOURS.map((h) => (
                  <option key={h} value={h}>{hourLabel(h)}</option>
                ))}
              </select>
            </label>
            <label className="facility__field">
              <span>End</span>
              <select value={form.end} onChange={(e) => update('end', e.target.value)} disabled={isLaundry} aria-invalid={Boolean(errors.end)}>
                <option value="">Choose</option>
                {endOptions.map((h) => (
                  <option key={h} value={h}>{hourLabel(h)}</option>
                ))}
              </select>
            </label>
          </div>
          {Object.values(errors).length > 0 && <p className="facility__error" role="alert">{Object.values(errors).join(' ')}</p>}

          <label className="facility__field">
            <span>Purpose (optional)</span>
            <input type="text" maxLength={120} placeholder="e.g. Club meeting, project work" value={form.purpose} onChange={(e) => update('purpose', e.target.value)} />
          </label>

          <div className="facility__price">
            <span>Price</span>
            <strong>₹0 (Free)</strong>
          </div>

          <button type="submit" className="btn btn-primary facility__submit" disabled={busy}>
            {busy ? 'Booking…' : 'Confirm Booking'}
          </button>

          <div className="facility__booked">
            <h3>Already booked on this date</h3>
            {dayBookings.length === 0 ? (
              <p>Nothing booked yet. Every hour is open.</p>
            ) : (
              <ul>
                {dayBookings.map((b) => (
                  <li key={b.starts_at}>
                    {formatTimeFrame(b.starts_at, b.ends_at)}
                    <span className={`facility__pill${b.mine ? ' facility__pill--mine' : ''}`}>{b.mine ? 'You' : 'Booked'}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}
