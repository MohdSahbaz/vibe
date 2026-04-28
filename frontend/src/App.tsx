import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Onboarding from './pages/Onboarding';
import EventChat from './pages/EventChat';
import EventDetails from './pages/EventDetails';
import Profile from './pages/Profile';
import { useAuth } from './context/AuthContext';
import ScrollToTop from './components/ScrollToTop';

function App() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin"/></div>;
  }

  // Redirect logic:
  // If user is logged in but NOT verified, force to /onboarding unless already there
  // If user is logged in AND verified, /onboarding redirects to /
  return (
    <Router>
      <ScrollToTop />
      <div className="min-h-screen app-container">
        <Routes>
          <Route path="/" element={user ? (user.isVerified ? <Dashboard /> : <Navigate to="/onboarding" />) : <LandingPage />} />
          <Route path="/login" element={user ? (user.isVerified ? <Navigate to="/" /> : <Navigate to="/onboarding" />) : <Login />} />
          <Route path="/signup" element={user ? (user.isVerified ? <Navigate to="/" /> : <Navigate to="/onboarding" />) : <Signup />} />
          
          <Route path="/onboarding" element={!user ? <Navigate to="/login" /> : (user.isVerified ? <Navigate to="/" /> : <Onboarding />)} />

          <Route path="/events/:id/chat" element={user ? (user.isVerified ? <EventChat /> : <Navigate to="/onboarding" />) : <Navigate to="/login" />} />
          <Route path="/events/:id" element={user ? (user.isVerified ? <EventDetails /> : <Navigate to="/onboarding" />) : <Navigate to="/login" />} />
          <Route path="/profiles/:id" element={user ? (user.isVerified ? <Profile /> : <Navigate to="/onboarding" />) : <Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
