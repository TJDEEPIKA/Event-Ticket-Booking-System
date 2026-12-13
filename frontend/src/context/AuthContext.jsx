import { createContext, useContext, useMemo, useState } from 'react';
import { adminLoginAccount, loginAccount, registerAccount } from '../services/api.js';

const AuthContext = createContext(null);

function cachedUser() {
  try { return JSON.parse(localStorage.getItem('evently_user') || 'null'); }
  catch { return null; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(cachedUser);
  const [loading, setLoading] = useState(false);

  function saveSession(session) {
    localStorage.setItem('evently_token', session.token);
    localStorage.setItem('evently_user', JSON.stringify(session.user));
    setUser(session.user);
  }

  async function login(credentials) {
    setLoading(true);
    try { const session = await loginAccount(credentials); saveSession(session); return session.user; }
    finally { setLoading(false); }
  }

  async function loginAdmin(credentials) {
    setLoading(true);
    try { const session = await adminLoginAccount(credentials); saveSession(session); return session.user; }
    finally { setLoading(false); }
  }

  async function register(details) {
    setLoading(true);
    try { const session = await registerAccount(details); saveSession(session); return session.user; }
    finally { setLoading(false); }
  }

  function logout() {
    localStorage.removeItem('evently_token');
    localStorage.removeItem('evently_user');
    setUser(null);
  }

  const value = useMemo(() => ({ user, loading, login, loginAdmin, register, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
