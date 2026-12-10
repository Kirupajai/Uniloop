import { Link, NavLink } from 'react-router-dom';
import './Layout.css';

// Top bar from the Figma "Explore" frame. "Sign in" / "My requests" need login
// (out of Sprint 1 scope), so the right-hand button is "List an item" instead.
export default function Header() {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="brand" aria-label="UniLoop home">
          UniLoop
        </Link>

        <nav className="site-nav" aria-label="Main">
          <NavLink to="/" end className="site-nav__link">
            Explore
          </NavLink>
          <NavLink to="/list" className="site-nav__link">
            List an item
          </NavLink>
        </nav>

        <Link to="/list" className="btn btn-primary btn-sm site-header__cta">
          List an item
        </Link>
      </div>
    </header>
  );
}
