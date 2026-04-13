import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Navbar from './components/common/Navbar';

// Auth Pages
import Login    from './components/auth/Login';
import Register from './components/auth/Register';

// Customer Pages
import Dashboard          from './components/customer/Dashboard';
import Deposit            from './components/customer/Deposit';
import Withdraw           from './components/customer/Withdraw';
import Transfer           from './components/customer/Transfer';
import TransactionHistory from './components/customer/TransactionHistory';

// Admin Pages
import AdminDashboard from './components/admin/AdminDashboard';
import CustomerList   from './components/admin/CustomerList';
import CustomerDetail from './components/admin/CustomerDetail';

const AppLayout = ({ children }) => {
  const { user } = useAuth();
  return (
    <>
      {user && <Navbar />}
      <main>{children}</main>
    </>
  );
};

const RootRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppLayout>
          <Routes>
            {/* Public routes */}
            <Route path="/login"    element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Customer routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute role="CUSTOMER"><Dashboard /></ProtectedRoute>
            } />
            <Route path="/deposit" element={
              <ProtectedRoute role="CUSTOMER"><Deposit /></ProtectedRoute>
            } />
            <Route path="/withdraw" element={
              <ProtectedRoute role="CUSTOMER"><Withdraw /></ProtectedRoute>
            } />
            <Route path="/transfer" element={
              <ProtectedRoute role="CUSTOMER"><Transfer /></ProtectedRoute>
            } />
            <Route path="/transactions" element={
              <ProtectedRoute role="CUSTOMER"><TransactionHistory /></ProtectedRoute>
            } />

            {/* Admin routes */}
            <Route path="/admin" element={
              <ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>
            } />
            <Route path="/admin/customers" element={
              <ProtectedRoute role="ADMIN"><CustomerList /></ProtectedRoute>
            } />
            <Route path="/admin/today-logins" element={
              <ProtectedRoute role="ADMIN"><CustomerList todayOnly={true} /></ProtectedRoute>
            } />
            <Route path="/admin/customers/:id" element={
              <ProtectedRoute role="ADMIN"><CustomerDetail /></ProtectedRoute>
            } />

            {/* Root redirect */}
            <Route path="/" element={<RootRedirect />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </Router>
    </AuthProvider>
  );
}

export default App;
