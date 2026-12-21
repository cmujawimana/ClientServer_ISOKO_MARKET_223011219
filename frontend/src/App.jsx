import { Routes, Route, Navigate } from 'react-router-dom';
import './index.css';
import Header from './components/Header';
import Home from './pages/Home';
import Landing from './pages/Landing';
import Login from './pages/Login';
import About from './pages/About';
import Sell from './pages/Sell';
import MyListings from './pages/MyListings';
import ListingDetail from './pages/ListingDetail';
import Messages from './pages/Messages';
import Dashboard from './pages/Dashboard';
import Sellers from './pages/Sellers';
import SellerProfile from './pages/SellerProfile';
import { useAuth } from './context/AuthContext';

export default function App() {
  const { user, loading } = useAuth();

  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/browse" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/about" element={<About />} />
          <Route path="/sell" element={
            <ProtectedRoute user={user} loading={loading}><Sell /></ProtectedRoute>
          } />
          <Route path="/my-listings" element={
            <ProtectedRoute user={user} loading={loading}><MyListings /></ProtectedRoute>
          } />
          <Route path="/listings/:id" element={<ListingDetail />} />
          <Route path="/messages" element={
            <ProtectedRoute user={user} loading={loading}><Messages /></ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute user={user} loading={loading} requiredRole="admin"><Dashboard /></ProtectedRoute>
          } />
          <Route path="/sellers" element={
            <ProtectedRoute user={user} loading={loading}><Sellers /></ProtectedRoute>
          } />
          <Route path="/sellers/:id" element={<SellerProfile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}

function ProtectedRoute({ children, user, loading, requiredRole }) {
  if (loading) return <div className="wrap section"><p className="muted">Checking your login…</p></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (requiredRole && user.role !== requiredRole) {
    return (
      <div className="wrap section">
        <h3>This page is for {requiredRole}s</h3>
        <p>Your account is a {user.role} account.</p>
        <button className="btn btn-dark" onClick={() => { window.location.href = '/'; }}>Back to browsing</button>
      </div>
    );
  }
  return children;
}
