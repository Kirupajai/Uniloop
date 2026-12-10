import { useState } from 'react';
import { formatPrice, formatTimeFrame } from '../utils/format.js';
import { CalendarIcon, UserIcon } from './Icons.jsx';
import './ListingCard.css';

const LONG_DETAILS = 140;

/**
 * One rental item, styled like the Figma resource cards, showing all 6 mandatory
 * fields: Photo, Item Name, Information Details, Price, Available Time Frame, Contact.
 */
export default function ListingCard({ listing, badge, children }) {
  const [showAll, setShowAll] = useState(false);
  const isLong = listing.info_details.length > LONG_DETAILS;

  return (
    <article className="listing-card">
      <div className="listing-card__media">
        <img src={listing.photo_url} alt={listing.item_name} loading="lazy" />
        {badge && <span className="listing-card__badge">{badge}</span>}
      </div>

      <div className="listing-card__body">
        <div className="listing-card__top">
          <span className="tag">{listing.category}</span>
          <span className="listing-card__price" aria-label={`Rental price ${formatPrice(listing.price_inr)}`}>
            {formatPrice(listing.price_inr)}
          </span>
        </div>

        <h3 className="listing-card__title">{listing.item_name}</h3>

        <p className={`listing-card__details${isLong && !showAll ? ' listing-card__details--clamped' : ''}`}>
          {listing.info_details}
        </p>
        {isLong && (
          <button type="button" className="btn-link listing-card__more" onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Show less' : 'Show more'}
          </button>
        )}

        <dl className="listing-card__meta">
          <div className="listing-card__row">
            <dt>
              <CalendarIcon width={15} height={15} />
              <span className="visually-hidden">Available time frame</span>
            </dt>
            <dd>{formatTimeFrame(listing.available_from, listing.available_to)}</dd>
          </div>
          <div className="listing-card__row">
            <dt>
              <UserIcon width={15} height={15} />
              <span className="visually-hidden">Lender contact details</span>
            </dt>
            <dd>{listing.contact_details}</dd>
          </div>
        </dl>
        {children && <div className="listing-card__actions">{children}</div>}
      </div>
    </article>
  );
}
