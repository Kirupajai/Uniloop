import { Routes, Route } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import MobileNav from './components/MobileNav.jsx';
import RequireAuth from './auth/RequireAuth.jsx';
import BrowsePage from './pages/BrowsePage.jsx';
import CreateListingPage from './pages/CreateListingPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import MyListingsPage from './pages/MyListingsPage.jsx';

// Browse is open to everyone. Publishing and "My listings" need sign-in (US-12).
export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<BrowsePage />} />
        <Route
          path="/list"
          element={
            <RequireAuth>
              <CreateListingPage />
            </RequireAuth>
          }
        />
        <Route
          path="/account"
          element={
            <RequireAuth>
              <MyListingsPage />
            </RequireAuth>
          }
        />
        <Route path="/signin" element={<AuthPage mode="signin" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="*" element={<BrowsePage />} />
      </Routes>
      <Footer />
      <MobileNav />
    </>
  );
}
