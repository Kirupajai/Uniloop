import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import Hero from '../components/Hero.jsx';
import usePageTitle from '../utils/usePageTitle.js';
import './LandingPage.css';

// Spec 005: public home screen. Explains what UniLoop offers; nothing is listed until sign-in.
const TRACKS = [
  {
    tag: 'Free · ₹0',
    title: 'Book campus facilities',
    text: 'Reserve college spaces in a few taps.',
    examples: ['Classrooms', 'Computer Labs', 'Seminar Halls', 'Auditorium', 'Courts', 'Speakers & Mics'],
    art: '/facilities/venues.svg',
  },
  {
    tag: 'Free · Hostel only',
    title: 'Hostel appliance slots',
    text: 'Book a 1-hour slot on your own hostel’s washing machines and drying racks.',
    examples: ['Washing Machine 1–3', 'Drying Rack 1–3', 'Boys · Girls · Guest House'],
    art: '/facilities/laundry.svg',
  },
  {
    tag: 'Paid · Peer to peer',
    title: 'Rent from people on campus',
    text: 'Borrow what you need from students, faculty and staff, or earn by listing what you don’t use. Ask our AI search in plain words, like “scooter Saturday under ₹300”.',
    examples: ['Vehicles', 'Electronics', 'Cookware', 'Stationery', 'Gym gear', 'Ice packs & heat pads'],
    art: '/facilities/peer.svg',
  },
];

const STEPS = ['Create your account', 'Find a facility or item', 'Book your slot'];

export default function LandingPage() {
  usePageTitle('');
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
            Get started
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
          {STEPS.map((step, index) => (
            <li key={step}>
              <span className="landing__step-number" aria-hidden="true">
                {index + 1}
              </span>
              <h3>{step}</h3>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
