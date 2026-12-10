import { NavLink } from 'react-router-dom';
import { GridIcon, PlusIcon, UserIcon } from './Icons.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import './Layout.css';

// Bottom menu on phones, like the Figma mobile frame: Explore / List an item / Account (US-12).
export default function MobileNav() {
  const { user } = useAuth();
  if (!user) return null; // signed-out visitors only see the home screen
  return (
    <nav className="mobile-nav" aria-label="Main (mobile)">
      <NavLink to="/explore" className="mobile-nav__link">
        <GridIcon />
        <span>Explore</span>
      </NavLink>
      <NavLink to="/list" className="mobile-nav__link">
        <PlusIcon />
        <span>List an item</span>
      </NavLink>
      <NavLink to="/account" className={({ isActive }) => `mobile-nav__link${isActive ? ' active' : ''}`}>
        <UserIcon />
        <span>Account</span>
      </NavLink>
    </nav>
  );
}
