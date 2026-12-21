import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Notice } from '../components/States';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  { value: 'buyer', label: 'Buy', desc: 'Browse items and message sellers' },
  { value: 'seller', label: 'Sell', desc: 'Post items, edit them, mark them sold' },
];

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ full_name: '', email: '', password: '', role: 'buyer' });
  const [errors, setErrors] = useState({});
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value });
    if (errors[k]) setErrors((p) => { const n = { ...p }; delete n[k]; return n; });
  };

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email address.';
    if (mode === 'signup') {
      if (!form.full_name.trim()) e.full_name = 'Full name is required.';
      if (form.password.length < 6) e.password = 'Password must be at least 6 characters.';
    } else if (!form.password) {
      e.password = 'Password is required.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  async function onSubmit(e) {
    e.preventDefault();
    setError(''); setInfo(''); setErrors({});
    if (!validate()) return;
    setBusy(true);
    try {
      if (mode === 'signup') {
        const res = await api.post('/auth/signup', {
          email: form.email.trim(),
          password: form.password,
          full_name: form.full_name.trim(),
          role: form.role,
        });
        localStorage.setItem('token', res.data.token);
        login({ token: res.data.token, user: res.data.user });
        setInfo('Account created. Welcome!');
        navigate(res.data.user.role === 'admin' ? '/dashboard' : '/');
      } else {
        const res = await api.post('/auth/login', {
          email: form.email.trim(),
          password: form.password,
        });
        localStorage.setItem('token', res.data.token);
        login({ token: res.data.token, user: res.data.user });
        navigate(res.data.user.role === 'admin' ? '/dashboard' : '/');
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Login failed.';
      if (err.response?.status === 400 && mode === 'signup') {
        setErrors({ email: msg });
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-layout">
        <div className="auth-side auth-brand-side">
          <div className="auth-brand">
            <span className="brand-tag" aria-hidden="true" />
            <strong>Isoko</strong>
          </div>
          <h2 className="auth-side-title">Buy and sell nearby.</h2>
          <p className="auth-side-body">
            Second-hand goods, bought and sold by people in your neighborhood. Phones, furniture,
            clothes, books, and more — message the seller directly and close the deal in person.
          </p>
        </div>

        <div className="auth-side auth-form-side">
          <div className="auth-card">
            <h1 className="auth-title">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
            <p className="auth-lead">
              {mode === 'login'
                ? 'Sign in to message sellers and manage your listings.'
                : 'Join Isoko to post items, message sellers, and track your deals.'}
            </p>

            <form className="auth-form" onSubmit={onSubmit}>
              {error && <div className="notice notice-error" role="alert">{error}</div>}
              {info && <div className="notice notice-ok" role="status">{info}</div>}

              {mode === 'signup' && (
                <div className="field">
                  <label htmlFor="name">Full name</label>
                  <input
                    id="name"
                    name="full_name"
                    autoComplete="name"
                    value={form.full_name}
                    onChange={set('full_name')}
                    placeholder="Jane Doe"
                    aria-invalid={!!errors.full_name}
                    aria-describedby={errors.full_name ? 'name-error' : undefined}
                  />
                  {errors.full_name && <span className="ferr" id="name-error">{errors.full_name}</span>}
                </div>
              )}

              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete={mode === 'login' ? 'email' : 'new-email'}
                  value={form.email}
                  onChange={set('email')}
                  placeholder="you@example.com"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
                {errors.email && <span className="ferr" id="email-error">{errors.email}</span>}
              </div>

              <div className="field password-field">
                <label htmlFor="password">Password</label>
                <div className="password-input">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    minLength={6}
                    value={form.password}
                    onChange={set('password')}
                    placeholder="••••••••"
                    aria-invalid={!!errors.password}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                  />
                  <button
                    type="button"
                    className="btn-ghost toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                {errors.password && <span className="ferr" id="password-error">{errors.password}</span>}
              </div>

              {mode === 'signup' && (
                <div className="field">
                  <label>I want to</label>
                  <div className="role-group">
                    {ROLES.map((r) => (
                      <label key={r.value} className={`role-opt ${form.role === r.value ? 'on' : ''}`}>
                        <input
                          type="radio"
                          name="role"
                          value={r.value}
                          checked={form.role === r.value}
                          onChange={set('role')}
                        />
                        <div>
                          <strong>{r.label}</strong>
                          <span className="role-desc">{r.desc}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {mode === 'login' && (
                <div className="auth-extra">
                  <label className="remember">
                    <input type="checkbox" defaultChecked /> Remember me
                  </label>
                  <a href="#" className="forgot" onClick={(e) => { e.preventDefault(); }}>Forgot password?</a>
                </div>
              )}

              <div className="auth-actions">
                <button className="btn btn-dark" type="submit" disabled={busy}>
                  {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
                </button>
              </div>
            </form>

            <p className="auth-switch">
              {mode === 'login'
                ? "Don't have an account? "
                : 'Already have an account? '}
              <button
                type="button"
                className="auth-switch-link"
                onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              >
                {mode === 'login' ? 'Sign up' : 'Log in'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
