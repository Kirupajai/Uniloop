import './Hero.css';

// Navy banner from the Figma "Explore" frame. Figma shows a campus photo on the right:
// drop the team's own photo into src/assets/ as hero-campus.jpg (or .jpeg/.png/.webp)
// and it is used automatically. Until then a brand-coloured "loop" pattern is shown.
const photos = import.meta.glob('../assets/hero-campus.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });
const campusPhoto = Object.values(photos)[0];

export default function Hero({
  title = 'Find what you need on campus.',
  subtitle = 'Book college facilities for free, or rent laptops, tripods, tablets and more from people on campus.',
  children,
}) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__content">
        <p className="hero__eyebrow">
          <span className="hero__dot" aria-hidden="true" />
          Share • Access • Repeat.
        </p>
        <h1 id="hero-title" className="hero__title">
          {title}
        </h1>
        <p className="hero__subtitle">{subtitle}</p>
        {children}
      </div>
      {campusPhoto ? (
        <div className="hero__art hero__art--photo" aria-hidden="true">
          <img src={campusPhoto} alt="" />
        </div>
      ) : (
        <div className="hero__art" aria-hidden="true">
          <span className="hero__ring hero__ring--one" />
          <span className="hero__ring hero__ring--two" />
          <span className="hero__ring hero__ring--three" />
        </div>
      )}
    </section>
  );
}
