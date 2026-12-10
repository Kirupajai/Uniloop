import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import './Layout.css';

// Top bar from the Figma "Explore" frame: Explore + My listings, and "Sign in" on the right (US-12).
export default function Header() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    navigate('/'); // leave any signed-in-only page first
    await signOut();
  }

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
          {user && (
            <NavLink to="/account" className="site-nav__link">
              My listings
            </NavLink>
          )}
        </nav>

        <div className="site-header__actions">
          {user ? (
            <>
              <span className="site-header__user" title={user.email}>
                Hi, {user.name.split(' ')[0]}
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/signin" className="btn btn-primary btn-sm">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
