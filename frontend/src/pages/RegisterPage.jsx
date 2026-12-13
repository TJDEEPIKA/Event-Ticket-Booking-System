import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export function RegisterPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault(); setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    if (form.password.length < 12) return setError('Your password must be at least 12 characters.');
    try { await register({ name: form.name, email: form.email, password: form.password }); navigate('/dashboard'); }
    catch (reason) { setError(reason.message); }
  }
  function change(field, value) { setForm((current) => ({ ...current, [field]: value })); }
  return <main className="auth-page"><section className="auth-card"><div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> COME ON IN</div><h1>Make room for<br /><em>more good nights.</em></h1><p className="auth-subtitle">Create an account and find your next thing.</p><form onSubmit={submit} className="auth-form"><label htmlFor="register-name">Full name<input id="register-name" autoComplete="name" required minLength="2" value={form.name} onChange={(e) => change('name', e.target.value)} placeholder="Ada Lovelace" /></label><label htmlFor="register-email">Email<input id="register-email" type="email" autoComplete="email" required value={form.email} onChange={(e) => change('email', e.target.value)} placeholder="you@example.com" /></label><label htmlFor="register-password">Password<input id="register-password" type="password" autoComplete="new-password" required minLength="12" value={form.password} onChange={(e) => change('password', e.target.value)} placeholder="At least 12 characters" /></label><label htmlFor="confirm-password">Confirm password<input id="confirm-password" type="password" autoComplete="new-password" required value={form.confirmPassword} onChange={(e) => change('confirmPassword', e.target.value)} placeholder="One more time" /></label>{error && <div className="notice notice-error" role="alert">{error}</div>}<button className="button button-primary button-large" disabled={loading}>{loading ? 'Creating account…' : 'Create account'} <span>↗</span></button></form><p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p></section></main>;
}
