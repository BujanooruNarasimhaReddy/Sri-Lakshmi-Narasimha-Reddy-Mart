import React, { createContext, useContext, useState, useEffect } from 'react';
import { login, demoLogin, getProfile } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('sln_mart_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('sln_mart_customer');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('sln_mart_token') || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && !user) {
      getProfile()
        .then(res => {
          if (res.data.success) {
            setUser(res.data.user);
            setCustomer(res.data.customer);
          }
        })
        .catch(() => logoutUser());
    }
  }, [token]);

  const loginUser = async (credentials) => {
    setLoading(true);
    try {
      const res = await login(credentials);
      if (res.data.success) {
        setUser(res.data.user);
        setCustomer(res.data.customer);
        setToken(res.data.token);
        localStorage.setItem('sln_mart_token', res.data.token);
        localStorage.setItem('sln_mart_user', JSON.stringify(res.data.user));
        if (res.data.customer) {
          localStorage.setItem('sln_mart_customer', JSON.stringify(res.data.customer));
        }
        return { success: true, user: res.data.user };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  };

  const demoSwitchRole = async (targetRole) => {
    setLoading(true);
    try {
      const res = await demoLogin(targetRole);
      if (res.data.success) {
        setUser(res.data.user);
        setCustomer(res.data.customer);
        setToken(res.data.token);
        localStorage.setItem('sln_mart_token', res.data.token);
        localStorage.setItem('sln_mart_user', JSON.stringify(res.data.user));
        if (res.data.customer) {
          localStorage.setItem('sln_mart_customer', JSON.stringify(res.data.customer));
        } else {
          localStorage.removeItem('sln_mart_customer');
        }
        return { success: true, user: res.data.user };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  };

  const logoutUser = () => {
    setUser(null);
    setCustomer(null);
    setToken(null);
    localStorage.removeItem('sln_mart_token');
    localStorage.removeItem('sln_mart_user');
    localStorage.removeItem('sln_mart_customer');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        customer,
        token,
        role: user ? user.role : 'Customer',
        isAuthenticated: !!token,
        loading,
        loginUser,
        demoSwitchRole,
        logoutUser,
        setUser,
        setCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
