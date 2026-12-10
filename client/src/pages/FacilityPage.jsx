import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bookFacility, getFacility } from '../services/api.js';
import { formatTimeFrame } from '../utils/format.js';
import FacilityArt from '../components/FacilityArt.jsx';
import usePageTitle from '../utils/usePageTitle.js';
import './FacilityPage.css';

const pad = (n) => String(n).padStart(2, '0');
const toDateInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const HOURS = Array.from({ length: 15 }, (_, i) => 7 + i); // slots start 7 am … 9 pm

function hourLabel(h) {
  return `${((h + 11) % 12) + 1} ${h >= 12 ? 'pm' : 'am'}`;
}

/** Spec 005 (US-04 / US-05): one facility, an hour grid of free/booked slots, and the ₹0 booking. */
export default function FacilityPage() {
  const { id } = useParams();
  const [facility, setFacility] = useState(null);
  const [status, setStatus] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [date, setDate] = useState(toDateInput(new Date()));
  const [range, setRange] = useState(null); // { start, end } in hours, end exclusive
  const [extra, setExtra] = useState({ purpose: '', vip_chairs: '', common_chairs: '' });
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const messageRef = useRef(null);
  usePageTitle(facility ? `Book ${facility.name}` : 'Book a facility');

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

  const at = (h) => {
    const [y, m, d] = date.split('-').map(Number);
    return new Date(y, m - 1, d, h);
  };

  function slotState(h) {
    if (!facility) return 'free';
    const from = at(h);
    const to = at(h + 1);
    const hit = facility.booked.find((b) => new Date(b.starts_at) < to && new Date(b.ends_at) > from);
    if (hit) return hit.mine ? 'mine' : 'booked';
    if (to <= new Date() || from < new Date(facility.available_from) || to > new Date(facility.available_to)) return 'closed';
    return 'free';
  }

  function pick(h) {
    setMessage(null);
    if (isLaundry || !range || h < range.start || range.end - range.start > 1 || h >= range.start + 12) {
      setRange({ start: h, end: h + 1 });
      return;
    }
    // Second tap extends the selection, as long as every hour in between is free.
    for (let x = range.start; x <= h; x += 1) {
      if (slotState(x) !== 'free') {
        setRange({ start: h, end: h + 1 });
        return;
      }
    }
    setRange({ start: range.start, end: h + 1 });
  }

  function changeDate(value) {
    setDate(value);
    setRange(null);
    setMessage(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!range) {
      setMessage({ kind: 'error', text: 'Tap a free time slot first.' });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const times = { starts_at: at(range.start).toISOString(), ends_at: at(range.end).toISOString() };
      const body = { ...times, purpose: extra.purpose.trim() };
      if (facility.needs_seating) {
        body.vip_chairs = extra.vip_chairs === '' ? 0 : Number(extra.vip_chairs);
        body.common_chairs = extra.common_chairs === '' ? 0 : Number(extra.common_chairs);
      }
      await bookFacility(id, body);
      setMessage({ kind: 'success', text: `Booked · ${formatTimeFrame(times.starts_at, times.ends_at)}` });
      setRange(null);
      setExtra({ purpose: '', vip_chairs: '', common_chairs: '' });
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
        <Link to="/explore" className="btn btn-secondary btn-sm">Back to facilities</Link>
      </main>
    );
  }

  const today = toDateInput(new Date());

  return (
    <main className="container page facility">
      <Link to="/explore" className="facility__back">← Facilities</Link>

      <div className="facility__layout">
        <article className="facility__card">
          <FacilityArt name={facility.name} category={facility.category} size="lg" />
          <div className="facility__body">
            <div className="listing-card__top">
              <span className="tag">{facility.category}</span>
              <span className="facility-free">Free</span>
            </div>
            <h1>{facility.name}</h1>
            {facility.info_details && <p>{facility.info_details}</p>}
            <p className="facility__contact">Queries: {facility.contact_details}</p>
          </div>
        </article>

        <form className="facility__form" onSubmit={handleSubmit} noValidate>
          <h2>Book a slot</h2>

          <label className="facility__field">
            <span>Date</span>
            <input type="date" min={today} value={date} onChange={(e) => changeDate(e.target.value)} />
          </label>

          <fieldset className="slots">
            <legend>{isLaundry ? 'Pick a 1-hour slot' : 'Pick a start time, then an end time'}</legend>
            <div className="slots__grid">
              {HOURS.map((h) => {
                const state = slotState(h);
                const selected = range && h >= range.start && h < range.end;
                return (
                  <button
                    key={h}
                    type="button"
                    className={`slot slot--${state}${selected ? ' slot--selected' : ''}`}
                    disabled={state !== 'free'}
                    aria-pressed={Boolean(selected)}
                    onClick={() => pick(h)}
                  >
                    {hourLabel(h)}
                  </button>
                );
              })}
            </div>
            <div className="slots__key" aria-hidden="true">
              <span><i className="slot--free" /> Free</span>
              <span><i className="slot--booked" /> Booked</span>
              <span><i className="slot--mine" /> Yours</span>
            </div>
          </fieldset>

          {facility.needs_seating && (
            <div className="facility__row">
              <label className="facility__field">
                <span>VIP chairs</span>
                <input type="number" inputMode="numeric" min="0" max="1000" placeholder="0" value={extra.vip_chairs} onChange={(e) => setExtra({ ...extra, vip_chairs: e.target.value })} />
              </label>
              <label className="facility__field">
                <span>Common chairs</span>
                <input type="number" inputMode="numeric" min="0" max="1000" placeholder="0" value={extra.common_chairs} onChange={(e) => setExtra({ ...extra, common_chairs: e.target.value })} />
              </label>
            </div>
          )}

          <label className="facility__field">
            <span>Purpose (optional)</span>
            <input type="text" maxLength={120} placeholder="e.g. Club meeting" value={extra.purpose} onChange={(e) => setExtra({ ...extra, purpose: e.target.value })} />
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
                {message.kind === 'success' && <> · <Link to="/account">My bookings</Link></>}
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary facility__submit" disabled={busy || !range}>
            {busy ? 'Booking…' : range ? `Book ${hourLabel(range.start)} – ${hourLabel(range.end)} · Free` : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </main>
  );
}
