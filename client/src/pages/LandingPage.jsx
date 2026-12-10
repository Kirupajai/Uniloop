import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import Hero from '../components/Hero.jsx';
import './LandingPage.css';

// Spec 005: public home screen. Explains what UniLoop offers; nothing is listed until sign-in.
const TRACKS = [
  {
    tag: 'Free · ₹0',
    title: 'Book campus facilities',
    text: 'Reserve college spaces in a few taps. Double-bookings are blocked automatically.',
    examples: ['Classroom 1–8', 'Computer Lab 1 & 2', 'Seminar Halls', 'Auditorium', 'Board Rooms', 'Basketball Court', 'Solo Cabins'],
    art: '/facilities/venues.svg',
  },
  {
    tag: 'Free · Hostel only',
    title: 'Hostel appliance slots',
    text: 'Book a 1-hour slot on your own hostel’s washing machines and drying racks. Other hostels’ machines stay hidden.',
    examples: ['Washing Machine 1–3', 'Drying Rack 1–3', 'Boys · Girls · Guest House'],
    art: '/facilities/laundry.svg',
  },
  {
    tag: 'Paid · Peer to peer',
    title: 'Rent from people on campus',
    text: 'Borrow what you need from students, faculty and staff, or earn by listing what you don’t use.',
    examples: ['Laptops', 'Tripods', 'Tablets', 'Cameras', 'Calculators', 'Vehicles', 'Books & Gear'],
    art: '/facilities/peer.svg',
  },
];

const STEPS = [
  ['Create your account', 'Use your name and email, and tell us your hostel.'],
  ['Explore', 'Free college facilities and paid peer rentals, in one place.'],
  ['Book or rent', 'Confirm a free slot, or contact the lender. Ask UniLoop AI if you’re not sure what to search.'],
];

export default function LandingPage() {
  const { user, checking } = useAuth();
  if (user) return <Navigate to="/explore" replace />;
  if (checking) return null;

  return (
    <main className="container page landing">
      <Hero
        title="Everything on campus, in one loop."
        subtitle="Book college facilities for free, reserve hostel laundry, and rent gear from people on campus."
      >
        <div className="landing__ctas">
          <Link to="/signup" className="btn landing__cta-primary">
            Create account
          </Link>
          <Link to="/signin" className="btn landing__cta-secondary">
            Sign in
          </Link>
        </div>
      </Hero>

      <section className="landing__section" aria-labelledby="offer-title">
        <h2 id="offer-title">What you can do on UniLoop</h2>
        <div className="landing__tracks">
          {TRACKS.map((track) => (
            <article key={track.title} className="landing__track">
              <img src={track.art} alt="" className="landing__art" />
              <div className="landing__track-body">
                <span className="tag">{track.tag}</span>
                <h3>{track.title}</h3>
                <p>{track.text}</p>
                <ul className="landing__examples" aria-label={`Examples: ${track.title}`}>
                  {track.examples.map((example) => (
                    <li key={example}>{example}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="landing__section" aria-labelledby="how-title">
        <h2 id="how-title">How it works</h2>
        <ol className="landing__steps">
          {STEPS.map(([title, text], index) => (
            <li key={title}>
              <span className="landing__step-number" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="landing__note">
          Reception, the Medical Room and Junk Storage are admin-only and are never bookable. Lender contact details are shown
          only to signed-in members.
        </p>
        <div className="landing__bottom-cta">
          <Link to="/signup" className="btn btn-primary">
            Get started, it’s free
          </Link>
        </div>
      </section>
    </main>
  );
}
