import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Account() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const isRegistering = mode === 'register';

  useEffect(() => {
    try {
      const token = localStorage.getItem('wheelhouse_token');
      const savedUser = localStorage.getItem('wheelhouse_user');

      if (token && savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch {
      localStorage.removeItem('wheelhouse_token');
      localStorage.removeItem('wheelhouse_user');
    }
  }, []);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setSuccess('');
    setPassword('');
    setConfirmPassword('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (isRegistering) {
      if (name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }

      if (password.length < 10) {
        setError('Your password must contain at least 10 characters.');
        return;
      }

      if (password !== confirmPassword) {
        setError('Your passwords do not match.');
        return;
      }
    }

    setLoading(true);

    try {
      const endpoint = isRegistering
        ? '/api/auth/register'
        : '/api/auth/login';

      const payload = isRegistering
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || (
          isRegistering
            ? 'Unable to create your account.'
            : 'Unable to sign in.'
        ));
      }

      if (!data.token || !data.user) {
        throw new Error('The server returned an incomplete account response.');
      }

      localStorage.setItem('wheelhouse_token', data.token);
      localStorage.setItem('wheelhouse_user', JSON.stringify(data.user));

      setUser(data.user);
      setPassword('');
      setConfirmPassword('');
      setName('');
      setError('');
      setSuccess('');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('wheelhouse_token');
    localStorage.removeItem('wheelhouse_user');

    setUser(null);
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
    setError('');
    setSuccess('');
    setMode('login');
  }

  return (
    <main className="account-page">
      <div className="account-panel">
        <span className="editorial-kicker">WHEELHOUSE ACCOUNT</span>

        {user ? (
          <div className="account-welcome">
            <div className="account-avatar">
              {user.name?.charAt(0)?.toUpperCase() || 'W'}
            </div>

            <h1>Welcome back<span>.</span></h1>
            <p className="account-intro">
              You are signed in to your Wheelhouse account.
            </p>

            <div className="account-user-details">
              <div>
                <span>NAME</span>
                <strong>{user.name}</strong>
              </div>

              <div>
                <span>EMAIL</span>
                <strong>{user.email}</strong>
              </div>

              <div>
                <span>ACCOUNT TYPE</span>
                <strong>{user.role}</strong>
              </div>
            </div>

            {user.role === 'admin' && (
              <p className="account-admin-note">
                Administrator account recognised.
              </p>
            )}

            <button className="account-submit" onClick={handleLogout}>
              Sign out <span>↗</span>
            </button>
          </div>
        ) : (
          <>
            <h1>
              {isRegistering ? (
                <>Make it<br /><em>yours.</em></>
              ) : (
                <>Good to have<br /><em>you back.</em></>
              )}
            </h1>

            <p className="account-intro">
              {isRegistering
                ? 'Create your Wheelhouse account and get started.'
                : 'Sign in to access your Wheelhouse account.'}
            </p>

            <div className="account-mode-switch">
              <button
                type="button"
                className={!isRegistering ? 'active' : ''}
                onClick={() => switchMode('login')}
                disabled={loading}
              >
                Sign in
              </button>

              <button
                type="button"
                className={isRegistering ? 'active' : ''}
                onClick={() => switchMode('register')}
                disabled={loading}
              >
                Create account
              </button>
            </div>

            <form className="account-form" onSubmit={handleSubmit}>
              {isRegistering && (
                <>
                  <label htmlFor="account-name">Full name</label>
                  <input
                    id="account-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your full name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    minLength={2}
                    maxLength={80}
                    required
                  />
                </>
              )}

              <label htmlFor="account-email">Email address</label>
              <input
                id="account-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <label htmlFor="account-password">Password</label>
              <input
                id="account-password"
                type="password"
                autoComplete={
                  isRegistering ? 'new-password' : 'current-password'
                }
                placeholder={
                  isRegistering
                    ? 'At least 10 characters'
                    : 'Enter your password'
                }
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={isRegistering ? 10 : undefined}
                required
              />

              {isRegistering && (
                <>
                  <label htmlFor="account-confirm-password">
                    Confirm password
                  </label>

                  <input
                    id="account-confirm-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Enter your password again"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                  />

                  <p className="account-form-hint">
                    Use at least 10 characters for your password.
                  </p>
                </>
              )}

              {error && (
                <p className="account-error" role="alert">{error}</p>
              )}

              {success && (
                <p className="account-success" role="status">{success}</p>
              )}

              <button
                className="account-submit"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? (isRegistering ? 'Creating account...' : 'Signing in...')
                  : (isRegistering ? 'Create account' : 'Sign in')}

                {!loading && <span>↗</span>}
              </button>
            </form>

            <p className="account-footnote">
              {isRegistering ? (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                  >
                    Sign in
                  </button>
                </>
              ) : (
                <>
                  New to Wheelhouse?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                  >
                    Create an account
                  </button>
                </>
              )}
            </p>

            <p className="account-footnote">
              Need assistance? <Link to="/services">Contact Wheelhouse</Link>
            </p>
          </>
        )}
      </div>
    </main>
  );
}
