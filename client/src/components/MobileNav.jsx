import { NavLink } from 'react-router-dom';
import { GridIcon, PlusIcon } from './Icons.jsx';
import './Layout.css';

// Bottom menu on phones, like the Figma mobile frame (Explore / Requests / Account).
// Requests and Account need login, so Sprint 1 shows Explore and List an item.
export default function MobileNav() {
  return (
    <nav className="mobile-nav" aria-label="Main (mobile)">
      <NavLink to="/" end className="mobile-nav__link">
        <GridIcon />
        <span>Explore</span>
      </NavLink>
      <NavLink to="/list" className="mobile-nav__link">
        <PlusIcon />
        <span>List an item</span>
      </NavLink>
    </nav>
  );
}
