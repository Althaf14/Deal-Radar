import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ConfirmProvider } from './context/ConfirmContext';
import { Toaster } from 'sonner';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Shops from './pages/Shops';
import ShopDetails from './pages/ShopDetails';
import ShopDashboard from './pages/ShopDashboard';
import Profile from './pages/Profile';
import CreateShop from './pages/CreateShop';
import CreateDeal from './pages/CreateDeal';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import Wishlist from './pages/Wishlist';
import Activity from './pages/Activity';
import DealDetails from './pages/DealDetails';
import Footer from './components/Footer';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

const LayoutWrapper = ({ children }) => {
  const location = useLocation();
  const hideFooter = ['/login', '/register', '/admin/login'].includes(location.pathname);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        {children}
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <ConfirmProvider>
        <Router>
          <Toaster 
            position="top-center" 
            expand={false} 
            richColors 
            theme="dark"
            toastOptions={{
              style: {
                background: 'rgba(30, 41, 59, 0.8)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '16px',
                color: '#f8fafc',
                fontFamily: 'Outfit, sans-serif'
              }
            }}
          />
          
          <LayoutWrapper>
            <Routes>
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Home />
                  </ProtectedRoute>
                }
              />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/shops"
                element={
                  <ProtectedRoute>
                    <Shops />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/shops/:id"
                element={
                  <ProtectedRoute>
                    <ShopDetails />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/deals/:id"
                element={
                  <ProtectedRoute>
                    <DealDetails />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/shop-dashboard"
                element={
                  <ProtectedRoute role="shop">
                    <ShopDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/create-shop"
                element={
                  <ProtectedRoute role="shop">
                    <CreateShop />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/create-deal/:shopId"
                element={
                  <ProtectedRoute role="shop">
                    <CreateDeal />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <ProtectedRoute>
                    <Wishlist />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/activity"
                element={
                  <ProtectedRoute>
                    <Activity />
                  </ProtectedRoute>
                }
              />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute role="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </LayoutWrapper>
        </Router>
      </ConfirmProvider>
    </AuthProvider>
  );
}

export default App;
