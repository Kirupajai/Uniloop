import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import usePageTitle from '../utils/usePageTitle.js';

// Shown for any address that is not a UniLoop page.
export default function NotFoundPage() {
  usePageTitle('Page not found');
  const { user } = useAuth();
  return (
    <main className="container page" style={{ textAlign: 'center', paddingTop: 'var(--space-8)' }}>
      <h1>Page not found</h1>
      <p>This link doesn’t go to a UniLoop page.</p>
      <Link to={user ? '/explore' : '/'} className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }}>
        {user ? 'Go to Explore' : 'Go to the home page'}
      </Link>
    </main>
  );
}
