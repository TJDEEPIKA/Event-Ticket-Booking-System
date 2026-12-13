import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault(); setError('');
    try { await login(form); navigate(location.state?.from || '/dashboard', { replace: true }); }
    catch (reason) { setError(reason.message); }
  }
  return <main className="auth-page"><section className="auth-card"><div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> WELCOME BACK</div><h1>Pick up where<br /><em>the fun is.</em></h1><p className="auth-subtitle">Log in to see your tickets and make the next plan.</p><form onSubmit={submit} className="auth-form"><label htmlFor="email">Email<input id="email" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label><label htmlFor="password">Password<input id="password" type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" /></label>{error && <div className="notice notice-error" role="alert">{error}</div>}<button className="button button-primary button-large" disabled={loading}>{loading ? 'Logging in…' : 'Log in'} <span>↗</span></button></form><p className="auth-switch">New around here? <Link to="/register">Create an account</Link></p><p className="auth-switch admin-login-switch">Administrator? <Link to="/admin/login">Admin sign in</Link></p></section></main>;
}
