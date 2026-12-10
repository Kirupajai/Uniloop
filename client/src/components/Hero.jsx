import './Hero.css';

// Navy banner from the Figma "Explore" frame. The right-hand photo in Figma is
// replaced by a brand-coloured "loop" pattern (no stock photos in the app).
export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__content">
        <p className="hero__eyebrow">
          <span className="hero__dot" aria-hidden="true" />
          Share • Access • Repeat.
        </p>
        <h1 id="hero-title" className="hero__title">
          Find what you need on campus.
        </h1>
        <p className="hero__subtitle">Rent laptops, tripods, tablets and more from people on campus.</p>
      </div>
      <div className="hero__art" aria-hidden="true">
        <span className="hero__ring hero__ring--one" />
        <span className="hero__ring hero__ring--two" />
        <span className="hero__ring hero__ring--three" />
      </div>
    </section>
  );
}
