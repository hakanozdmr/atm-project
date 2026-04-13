import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore session from localStorage on app load
    const storedToken = localStorage.getItem('atm_token');
    const storedUser  = localStorage.getItem('atm_user');

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('atm_token');
        localStorage.removeItem('atm_user');
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback((authResponse) => {
    const { token, ...userData } = authResponse;
    setToken(token);
    setUser(userData);
    localStorage.setItem('atm_token', token);
    localStorage.setItem('atm_user', JSON.stringify(userData));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('atm_token');
    localStorage.removeItem('atm_user');
  }, []);

  const isAdmin    = user?.role === 'ADMIN';
  const isCustomer = user?.role === 'CUSTOMER';

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAdmin, isCustomer, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
