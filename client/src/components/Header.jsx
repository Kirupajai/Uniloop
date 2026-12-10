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
              <Link to="/signup" className="btn btn-primary btn-sm site-header__join">
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
