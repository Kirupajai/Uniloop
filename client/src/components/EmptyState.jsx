import { Link } from 'react-router-dom';
import { InboxIcon } from './Icons.jsx';
import './EmptyState.css';

// Exact empty-state wording from spec.md (US-02, Edge Case — Empty State).
export const EMPTY_MESSAGE = 'No items available right now. Try adjusting your filters or list an item!';

export default function EmptyState() {
  return (
    <div className="empty-state">
      <InboxIcon width={36} height={36} />
      <p>{EMPTY_MESSAGE}</p>
      <Link to="/list" className="btn btn-primary btn-sm">
        List an item
      </Link>
    </div>
  );
}
