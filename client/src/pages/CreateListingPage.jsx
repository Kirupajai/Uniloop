import { useNavigate } from 'react-router-dom';
import ListingForm from '../components/ListingForm.jsx';
import usePageTitle from '../utils/usePageTitle.js';
import './CreateListingPage.css';

/** "List an Item" page (T-103, US-01). After publishing, go to Browse where the item appears first. */
export default function CreateListingPage() {
  usePageTitle('List an item');
  const navigate = useNavigate();

  return (
    <main className="container page">
      <div className="create-listing">
        <header className="create-listing__header">
          <p className="create-listing__eyebrow">Share • Access • Repeat.</p>
          <h1>List an item</h1>
          <p>Earn from things you're not using. All fields are required.</p>
        </header>
        <div className="create-listing__card">
          <ListingForm onPublished={(listing) => navigate('/explore?tab=rentals', { state: { published: listing.item_name } })} />
        </div>
      </div>
    </main>
  );
}
