import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import './Layout.css';

// Signed out: logo + Sign in / Create account. Signed in: Explore, List an item, Account (Spec 005).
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
        <Link to={user ? '/explore' : '/'} className="brand" aria-label="UniLoop home">
          <svg className="brand__mark" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#0f2d6b" />
            <circle cx="13" cy="16" r="6.5" fill="none" stroke="#fff" strokeWidth="3" />
            <circle cx="19" cy="16" r="6.5" fill="none" stroke="#38bdf8" strokeWidth="3" />
          </svg>
          UniLoop
        </Link>

        <nav className="site-nav" aria-label="Main">
          {user && (
            <>
              <NavLink to="/explore" className="site-nav__link">
                Explore
              </NavLink>
              <NavLink to="/list" className="site-nav__link">
                List an item
              </NavLink>
              <NavLink to="/account" className="site-nav__link">
                My account
              </NavLink>
            </>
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
            <>
              <Link to="/signin" className="btn btn-secondary btn-sm">
                Sign in
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
