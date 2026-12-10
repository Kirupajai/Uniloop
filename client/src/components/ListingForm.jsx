import { useEffect, useRef, useState } from 'react';
import { createListing } from '../services/api.js';
import { CATEGORIES, localInputToIso, nowLocalInput } from '../utils/format.js';
import { ImageIcon } from './Icons.jsx';
import PriceSuggester from './PriceSuggester.jsx';
import './ListingForm.css';

// Same names the backend uses, so its error messages land on the right field.
const LABELS = {
  item_name: 'Item Name',
  category: 'Category',
  photo: 'Photo',
  info_details: 'Information Details',
  price_inr: 'Rental Price',
  available_from: 'Available From',
  available_to: 'Available To',
  contact_details: 'Contact Details',
};
const MAX_LENGTH = { item_name: 100, info_details: 1000, contact_details: 200 };
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const EMPTY = {
  item_name: '',
  category: '',
  info_details: '',
  price_inr: '',
  available_from: '',
  available_to: '',
  contact_details: '',
};

function checkPhoto(file) {
  if (!file) return 'Photo is required.';
  if (!PHOTO_TYPES.includes(file.type)) return 'Photo must be a JPG, PNG or WebP image.';
  if (file.size > MAX_PHOTO_BYTES) return 'Photo must be 5 MB or smaller.';
  return '';
}

// Same rules as the server (constitution §3). The server checks again — this is just faster feedback.
function validate(values, photo) {
  const errors = {};

  for (const field of ['item_name', 'info_details', 'contact_details']) {
    const text = values[field].trim();
    if (!text) errors[field] = `${LABELS[field]} is required.`;
    else if (text.length > MAX_LENGTH[field]) {
      errors[field] = `${LABELS[field]} must be ${MAX_LENGTH[field]} characters or fewer.`;
    }
  }

  if (!values.category) errors.category = 'Category is required.';

  const photoError = checkPhoto(photo);
  if (photoError) errors.photo = photoError;

  const price = Number(values.price_inr);
  if (values.price_inr === '') errors.price_inr = 'Rental Price is required.';
  else if (!(price > 0)) errors.price_inr = 'Rental Price must be more than ₹0.';
  else if (price > 100000) errors.price_inr = 'Rental Price must be ₹1,00,000 or less.';

  if (!values.available_from) errors.available_from = 'Available From is required.';
  if (!values.available_to) errors.available_to = 'Available To is required.';
  if (values.available_from && values.available_to) {
    const from = new Date(values.available_from);
    const to = new Date(values.available_to);
    if (to <= from) {
      errors.available_to =
        'Available To must be later than Available From. Please select a valid future time frame.';
    } else if (to <= new Date()) {
      errors.available_to = 'This time frame has already ended. Please select a valid future time frame.';
    }
  }

  return errors;
}

/** "List an Item" form (T-103, US-01) with all 6 mandatory fields plus category. */
export default function ListingForm({ onPublished }) {
  const [values, setValues] = useState(EMPTY);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const summaryRef = useRef(null);
  const minDate = nowLocalInput();

  // Free the photo preview's memory when it changes or the page closes.
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors(({ [field]: _removed, ...rest }) => rest);
  }

  function handlePhoto(event) {
    const file = event.target.files?.[0] || null;
    const problem = file ? checkPhoto(file) : '';
    setErrors(({ photo: _removed, ...rest }) => (problem ? { ...rest, photo: problem } : rest));
    if (!file || problem) {
      setPhoto(null);
      setPreview('');
      return;
    }
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }

  function showErrors(found) {
    setErrors(found);
    requestAnimationFrame(() => summaryRef.current?.focus());
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');

    const found = validate(values, photo);
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }

    const formData = new FormData();
    formData.append('item_name', values.item_name.trim());
    formData.append('category', values.category);
    formData.append('info_details', values.info_details.trim());
    formData.append('price_inr', values.price_inr);
    formData.append('available_from', localInputToIso(values.available_from));
    formData.append('available_to', localInputToIso(values.available_to));
    formData.append('contact_details', values.contact_details.trim());
    formData.append('photo', photo);

    setSubmitting(true);
    try {
      const listing = await createListing(formData);
      onPublished(listing);
    } catch (error) {
      if (error.details && Object.keys(error.details).length > 0) {
        showErrors(error.details);
      } else {
        setSubmitError(error.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const errorFields = Object.keys(LABELS).filter((field) => errors[field]);
  const fieldProps = (field) => ({
    id: field,
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `${field}-error` : undefined,
  });
  const fieldError = (field) =>
    errors[field] ? (
      <p id={`${field}-error`} className="field__error">
        {errors[field]}
      </p>
    ) : null;

  return (
    <form className="listing-form" onSubmit={handleSubmit} noValidate>
      {errorFields.length > 0 && (
        <div className="alert alert-error form-summary" role="alert" tabIndex={-1} ref={summaryRef}>
          <strong>Please fix {errorFields.length === 1 ? 'this field' : 'these fields'}:</strong>{' '}
          {errorFields.map((field) => LABELS[field]).join(', ')}
        </div>
      )}
      {submitError && (
        <div className="alert alert-error form-summary" role="alert">
          {submitError}
        </div>
      )}

      {/* 1. Item Name */}
      <div className="field">
        <label htmlFor="item_name">Item name</label>
        <input
          {...fieldProps('item_name')}
          type="text"
          maxLength={MAX_LENGTH.item_name}
          placeholder="e.g. Canon EOS 200D camera"
          value={values.item_name}
          onChange={(e) => update('item_name', e.target.value)}
        />
        {fieldError('item_name')}
      </div>

      {/* Category (for the Browse filter) */}
      <div className="field">
        <label htmlFor="category">Category</label>
        <select {...fieldProps('category')} value={values.category} onChange={(e) => update('category', e.target.value)}>
          <option value="">Choose a category</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        {fieldError('category')}
      </div>

      {/* 2. Photo */}
      <div className="field">
        <span className="field__label" id="photo-label">
          Photo
        </span>
        {/* The real file input is hidden; the dashed box below is its clickable label. */}
        <input
          id="photo"
          className="visually-hidden"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-labelledby="photo-label"
          aria-invalid={Boolean(errors.photo)}
          aria-describedby={errors.photo ? 'photo-error' : undefined}
          onChange={handlePhoto}
        />
        <label htmlFor="photo" className={`photo-drop${errors.photo ? ' photo-drop--error' : ''}`}>
          {preview ? (
            <img src={preview} alt="Selected item" className="photo-drop__preview" />
          ) : (
            <span className="photo-drop__empty">
              <ImageIcon width={28} height={28} />
              <span>Tap to add a photo</span>
              <small>JPG, PNG or WebP, up to 5 MB</small>
            </span>
          )}
        </label>
        {preview && (
          <label htmlFor="photo" className="btn-link photo-drop__change">
            Change photo
          </label>
        )}
        {fieldError('photo')}
      </div>

      {/* 3. Information Details */}
      <div className="field">
        <label htmlFor="info_details">Information details</label>
        <textarea
          {...fieldProps('info_details')}
          rows={4}
          maxLength={MAX_LENGTH.info_details}
          placeholder="Model, condition, what's included, pickup point…"
          value={values.info_details}
          onChange={(e) => update('info_details', e.target.value)}
        />
        {fieldError('info_details')}
      </div>

      {/* 4. Rental Price */}
      <div className="field field--price">
        <label htmlFor="price_inr">Rental price</label>
        <div className="input-prefix">
          <span aria-hidden="true">₹</span>
          <input
            {...fieldProps('price_inr')}
            type="number"
            inputMode="decimal"
            min="1"
            step="any"
            placeholder="150"
            value={values.price_inr}
            onChange={(e) => update('price_inr', e.target.value)}
          />
        </div>
        {fieldError('price_inr')}
        <PriceSuggester
          itemName={values.item_name}
          category={values.category}
          details={values.info_details}
          onUse={(price) => update('price_inr', price)}
        />
      </div>

      {/* 5. Available Time Frame */}
      <fieldset className="field-group">
        <legend>Available time frame</legend>
        <div className="field-row">
          <div className="field">
            <label htmlFor="available_from">From</label>
            <input
              {...fieldProps('available_from')}
              type="datetime-local"
              min={minDate}
              value={values.available_from}
              onChange={(e) => update('available_from', e.target.value)}
            />
            {fieldError('available_from')}
          </div>
          <div className="field">
            <label htmlFor="available_to">To</label>
            <input
              {...fieldProps('available_to')}
              type="datetime-local"
              min={values.available_from || minDate}
              value={values.available_to}
              onChange={(e) => update('available_to', e.target.value)}
            />
            {fieldError('available_to')}
          </div>
        </div>
      </fieldset>

      {/* 6. Contact Details */}
      <div className="field">
        <label htmlFor="contact_details">Contact details</label>
        <input
          {...fieldProps('contact_details')}
          type="text"
          maxLength={MAX_LENGTH.contact_details}
          placeholder="Your name and phone number or hostel room"
          value={values.contact_details}
          onChange={(e) => update('contact_details', e.target.value)}
        />
        <p className="field__hint">Shown on your listing so renters can reach you. Payment is settled directly with you.</p>
        {fieldError('contact_details')}
      </div>

      <button type="submit" className="btn btn-primary listing-form__submit" disabled={submitting}>
        {submitting ? 'Publishing…' : 'Publish'}
      </button>
    </form>
  );
}
