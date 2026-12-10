import { useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import './AuthPage.css';

const LABELS = { name: 'Full name', email: 'Email', password: 'Password' };

/** US-12: "Sign in" and "Create account" share this page (mode decides which). */
export default function AuthPage({ mode }) {
  const isSignUp = mode === 'signup';
  const { user, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const summaryRef = useRef(null);

  if (user && !busy) return <Navigate to={from} replace />;

  const fields = isSignUp ? ['name', 'email', 'password'] : ['email', 'password'];

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors(({ [field]: _removed, ...rest }) => rest);
  }

  function check() {
    const found = {};
    if (isSignUp && !values.name.trim()) found.name = 'Full name is required.';
    if (!values.email.trim()) found.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) found.email = 'Please enter a valid email address.';
    if (!values.password) found.password = 'Password is required.';
    else if (isSignUp && values.password.length < 8) found.password = 'Password must be at least 8 characters.';
    return found;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    const found = check();
    if (Object.keys(found).length > 0) {
      setErrors(found);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setBusy(true);
    try {
      const payload = { email: values.email.trim(), password: values.password };
      if (isSignUp) await signUp({ ...payload, name: values.name.trim() });
      else await signIn(payload);
      navigate(from, { replace: true });
    } catch (error) {
      setBusy(false);
      if (error.details && Object.keys(error.details).length > 0) setErrors(error.details);
      setMessage(error.message);
      requestAnimationFrame(() => summaryRef.current?.focus());
    }
  }

  const fieldProps = (field) => ({
    id: field,
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `${field}-error` : undefined,
  });

  return (
    <main className="container page">
      <div className="auth">
        <header className="auth__header">
          <p className="auth__eyebrow">Share • Access • Repeat.</p>
          <h1>{isSignUp ? 'Create your account' : 'Sign in to UniLoop'}</h1>
          <p>{isSignUp ? 'Join your campus community to list and rent items.' : 'Welcome back! Sign in to list items and manage your listings.'}</p>
        </header>

        <form className="auth__card" onSubmit={handleSubmit} noValidate>
          {(message || Object.keys(errors).length > 0) && (
            <div className="alert alert-error" role="alert" tabIndex={-1} ref={summaryRef}>
              {message || `Please fix: ${fields.filter((f) => errors[f]).map((f) => LABELS[f]).join(', ')}`}
            </div>
          )}

          {fields.map((field) => (
            <div className="auth__field" key={field}>
              <label htmlFor={field}>{LABELS[field]}</label>
              <input
                {...fieldProps(field)}
                type={field === 'password' ? 'password' : field === 'email' ? 'email' : 'text'}
                autoComplete={
                  field === 'password' ? (isSignUp ? 'new-password' : 'current-password') : field === 'email' ? 'email' : 'name'
                }
                maxLength={field === 'name' ? 60 : field === 'email' ? 254 : 72}
                value={values[field]}
                onChange={(e) => update(field, e.target.value)}
              />
              {field === 'password' && isSignUp && !errors.password && <p className="auth__hint">At least 8 characters.</p>}
              {errors[field] && (
                <p id={`${field}-error`} className="auth__error">
                  {errors[field]}
                </p>
              )}
            </div>
          ))}

          <button type="submit" className="btn btn-primary auth__submit" disabled={busy}>
            {busy ? 'Please wait…' : isSignUp ? 'Create account' : 'Sign in'}
          </button>

          <p className="auth__switch">
            {isSignUp ? 'Already have an account? ' : 'New to UniLoop? '}
            <Link to={isSignUp ? '/signin' : '/signup'} state={{ from }}>
              {isSignUp ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
