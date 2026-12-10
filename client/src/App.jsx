import { Routes, Route } from 'react-router-dom';
import BrowsePage from './pages/BrowsePage.jsx';
import CreateListingPage from './pages/CreateListingPage.jsx';

// The two Sprint 1 screens (plan.md §1): Browse at "/" and List an Item at "/list".
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<BrowsePage />} />
      <Route path="/list" element={<CreateListingPage />} />
    </Routes>
  );
}
