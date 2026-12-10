import './FacilityArt.css';
// Pictures for college facilities, drawn in the page (no image files to load),
// so they always appear, even on slow phone connections.
const COLORS = {
  'Academic Spaces': ['#1e3a8a', '#2563eb'],
  'Event & Seminar Venues': ['#3b0764', '#7c3aed'],
  'Offices, Cabins & Support': ['#134e4a', '#0d9488'],
  'Sports & Recreation': ['#7c2d12', '#ea580c'],
  'Campus Media': ['#1e293b', '#475569'],
  'Hostel Appliances': ['#075985', '#0284c7'],
};

const S = { fill: 'none', stroke: '#fff', strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round' };
const A = { ...S, stroke: '#67e8f9' };

const ICONS = {
  classroom: <><rect x="14" y="14" width="36" height="24" rx="2" {...S} /><path d="M22 23h14M22 30h9" {...A} /><path d="M24 50l8-12 8 12" {...S} /></>,
  lab: <><rect x="12" y="14" width="40" height="26" rx="3" {...S} /><path d="M26 50h12M32 40v10" {...S} /><path d="M20 22l5 5-5 5M29 32h8" {...A} /></>,
  library: <><path d="M14 16h10v34H14zM26 16h10v34H26z" {...S} /><path d="M40 18l8-2 6 32-8 2z" {...S} /><path d="M17 24h4M29 24h4" {...A} /></>,
  hall: <><path d="M12 26L32 14l20 12z" {...S} /><path d="M16 30v16M26 30v16M38 30v16M48 30v16M12 50h40" {...S} /><circle cx="32" cy="21" r="2" fill="#67e8f9" /></>,
  board: <><rect x="14" y="26" width="36" height="12" rx="6" {...S} /><circle cx="20" cy="20" r="3" {...A} /><circle cx="32" cy="18" r="3" {...A} /><circle cx="44" cy="20" r="3" {...A} /><path d="M18 38v8M46 38v8" {...S} /></>,
  outdoor: <><path d="M10 48h44" {...S} /><path d="M20 48V34M20 34c-6 0-8-6-4-10 0-6 8-8 10-2 6 0 6 8 0 10-2 2-4 2-6 2z" {...S} /><path d="M38 40c4-6 12-6 16 0" {...A} /><circle cx="46" cy="18" r="5" {...A} /></>,
  cabin: <><rect x="18" y="12" width="28" height="38" rx="2" {...S} /><circle cx="40" cy="32" r="2" fill="#67e8f9" /><path d="M12 50h40" {...S} /></>,
  dining: <><path d="M20 14v12a4 4 0 0 0 8 0V14M24 26v24" {...S} /><path d="M42 14c-5 2-6 10-6 16h6v20" {...S} /><path d="M10 50h44" {...A} /></>,
  court: <><circle cx="32" cy="32" r="18" {...S} /><path d="M14 32h36M32 14v36M20 19c7 7 7 19 0 26M44 19c-7 7-7 19 0 26" {...S} /></>,
  games: <><rect x="10" y="22" width="44" height="22" rx="11" {...S} /><path d="M20 33h8M24 29v8" {...S} /><circle cx="40" cy="31" r="2" fill="#67e8f9" /><circle cx="45" cy="36" r="2" fill="#67e8f9" /></>,
  screen: <><rect x="10" y="14" width="44" height="28" rx="3" {...S} /><path d="M26 50h12M32 42v8" {...S} /><path d="M27 23l9 5-9 5z" {...A} /></>,
  notice: <><rect x="12" y="12" width="40" height="34" rx="2" {...S} /><path d="M18 20h12v10H18zM34 20h12M34 26h8M18 36h28" {...A} /><path d="M20 46v6M44 46v6" {...S} /></>,
  speaker: <><rect x="20" y="10" width="24" height="44" rx="4" {...S} /><circle cx="32" cy="38" r="8" {...S} /><circle cx="32" cy="20" r="3" {...A} /></>,
  mic: <><rect x="26" y="10" width="12" height="24" rx="6" {...S} /><path d="M20 30a12 12 0 0 0 24 0M32 42v10M24 52h16" {...S} /></>,
  light: <><path d="M22 22l20-8v28l-20-8z" {...S} /><path d="M14 24v8M46 20l6-4M46 36l6 4M48 28h6" {...A} /><path d="M26 34v14h8" {...S} /></>,
  serial: <><path d="M8 18c8 10 16 10 24 0s16-10 24 0" {...S} /><circle cx="14" cy="28" r="3" {...A} /><circle cx="24" cy="30" r="3" {...A} /><circle cx="40" cy="30" r="3" {...A} /><circle cx="50" cy="28" r="3" {...A} /><circle cx="32" cy="22" r="3" {...A} /></>,
  projector: <><rect x="10" y="24" width="40" height="18" rx="3" {...S} /><circle cx="22" cy="33" r="5" {...A} /><path d="M50 30l6-4v14l-6-4M16 42v6M44 42v6" {...S} /></>,
  washer: <><rect x="16" y="10" width="32" height="44" rx="4" {...S} /><circle cx="32" cy="34" r="11" {...S} /><path d="M26 35c3-3 6 3 12 0" {...A} /><circle cx="22" cy="17" r="2" fill="#67e8f9" /></>,
  rack: <><path d="M12 20h40M16 20l-4 32M48 20l4 32M14 34h36" {...S} /><path d="M20 20v10h8V20M36 20v12h8V20" {...A} /></>,
};

export function facilityKind(name = '') {
  const n = name.toLowerCase();
  if (n.startsWith('classroom')) return 'classroom';
  if (n.includes('computer lab')) return 'lab';
  if (n === 'library') return 'library';
  if (n.includes('board room')) return 'board';
  if (n.includes('lawn') || n.includes('amphitheatre')) return 'outdoor';
  if (n.includes('auditorium') || n.includes('seminar') || n.includes('open hall')) return 'hall';
  if (n.includes('dining')) return 'dining';
  if (n.includes('cabin')) return 'cabin';
  if (n.includes('court')) return 'court';
  if (n.includes('games')) return 'games';
  if (n.includes('tv')) return 'screen';
  if (n.includes('notice')) return 'notice';
  if (n.includes('speaker')) return 'speaker';
  if (n.includes('microphone')) return 'mic';
  if (n.includes('spot light')) return 'light';
  if (n.includes('serial')) return 'serial';
  if (n.includes('projector')) return 'projector';
  if (n.includes('washing')) return 'washer';
  if (n.includes('drying')) return 'rack';
  return 'cabin';
}

/** A coloured tile with an icon for the facility. size: 'sm' (list rows) or 'lg' (facility page). */
export default function FacilityArt({ name, category, size = 'sm' }) {
  const [from, to] = COLORS[category] || COLORS['Academic Spaces'];
  return (
    <div
      className={`facility-art facility-art--${size}`}
      style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64">{ICONS[facilityKind(name)]}</svg>
    </div>
  );
}
