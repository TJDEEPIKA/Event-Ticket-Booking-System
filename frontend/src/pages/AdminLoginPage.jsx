import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export function AdminLoginPage() {
  const { loginAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      await loginAdmin(form);
      navigate(location.state?.from || '/admin/dashboard', { replace: true });
    } catch (reason) {
      setError(reason.message);
    }
  }

  return <main className="auth-page"><section className="auth-card admin-auth-card"><div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> ADMINISTRATOR ACCESS</div><h1>Administrator <em>Sign In</em></h1><p className="auth-subtitle">Sign in with the administrator account provisioned for this system.</p><form onSubmit={submit} className="auth-form"><label htmlFor="admin-email">Admin email<input id="admin-email" type="email" autoComplete="username" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="admin@example.com" /></label><label htmlFor="admin-password">Password<input id="admin-password" type="password" autoComplete="current-password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Your admin password" /></label>{error && <div className="notice notice-error" role="alert">{error}</div>}<button className="button button-primary button-large" disabled={loading}>{loading ? 'Signing in…' : 'Sign in to admin'} <span>↗</span></button></form><p className="auth-switch">Looking for your account? <Link to="/login">User login</Link></p></section></main>;
}
