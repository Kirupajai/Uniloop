import { Routes, Route } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import MobileNav from './components/MobileNav.jsx';
import RequireAuth from './auth/RequireAuth.jsx';
import LandingPage from './pages/LandingPage.jsx';
import ExplorePage from './pages/ExplorePage.jsx';
import FacilityPage from './pages/FacilityPage.jsx';
import RentalPage from './pages/RentalPage.jsx';
import CreateListingPage from './pages/CreateListingPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import MyListingsPage from './pages/MyListingsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

const signedIn = (page) => <RequireAuth>{page}</RequireAuth>;

// Spec 005: public home → sign in → Explore (campus facilities + peer rentals).
// Everything except the home screen and the sign-in pages needs an account.
export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signin" element={<AuthPage mode="signin" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/explore" element={signedIn(<ExplorePage />)} />
        <Route path="/facilities/:id" element={signedIn(<FacilityPage />)} />
        <Route path="/rentals/:id" element={signedIn(<RentalPage />)} />
        <Route path="/list" element={signedIn(<CreateListingPage />)} />
        <Route path="/account" element={signedIn(<MyListingsPage />)} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Footer />
      <MobileNav />
    </>
  );
}
