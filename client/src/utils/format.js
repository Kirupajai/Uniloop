// Small helpers for showing prices and dates the same way everywhere.

export const CATEGORIES = ['Vehicles', 'Electronics', 'Utensils & Cookware', 'Stationery', 'Gym & Workout', 'Health Aids', 'Other'];

/** Short hint under each rental category in the form and filters. */
export const CATEGORY_HINTS = { 'Health Aids': 'Ice packs, heat pads' };

export const FACILITY_CATEGORIES = ['Academic Spaces', 'Event & Seminar Venues', 'Offices, Cabins & Support', 'Sports & Recreation', 'Campus Media', 'Hostel Appliances'];
export const MEMBER_ROLES = ['Student', 'Regular Faculty', 'Visiting Faculty', 'Supporting / Admin Staff'];
export const HOSTEL_OPTIONS = ['Boys Hostel', 'Girls Hostel', 'Guest House', 'None'];

export function formatPrice(value) {
  return `₹${Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

const dayFormat = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const timeFormat = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });

function formatDateTime(iso) {
  const date = new Date(iso);
  return `${dayFormat.format(date)}, ${timeFormat.format(date)}`;
}

/** "Sat, 12 Dec, 10:00 am → 6:00 pm" (date shown once when start and end are the same day) */
export function formatTimeFrame(fromIso, toIso) {
  const sameDay = dayFormat.format(new Date(fromIso)) === dayFormat.format(new Date(toIso));
  return `${formatDateTime(fromIso)} → ${sameDay ? timeFormat.format(new Date(toIso)) : formatDateTime(toIso)}`;
}

/** Value from <input type="datetime-local"> (user's local time) → ISO string with time zone. */
export function localInputToIso(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

/** ISO string → value for <input type="datetime-local"> in the user's local time. */
export function isoToLocalInput(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

/** Current local time, for the "min" of date pickers. */
export function nowLocalInput() {
  return isoToLocalInput(new Date().toISOString());
}
