import { useEffect } from 'react';

/** Sets the browser-tab title, e.g. "Book Seminar Hall 1 · UniLoop". */
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · UniLoop` : 'UniLoop';
  }, [title]);
}
