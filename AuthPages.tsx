import React, {useState} from 'react';
import {useStore} from '../context/StoreContext';
import {api} from '../lib/api';

function getRedirectTarget(route: string): string {
  const qs = route.includes('?') ? route.split('?')[1] : '';
  const redirect = new URLSearchParams(qs).get('redirect');
  if (redirect && redirect.startsWith('/') && !redirect.startsWith('//')) {
    return redirect;
  }
  return '/profile';
}

export function LoginPage() {
  const {route, navigate, loginSuccess, pushToast} = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Forgot password modal state
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetPhone, setResetPhone] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  const redirectTarget = getRedirectTarget(route);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.login({email, password});
      await loginSuccess(res.user, res.token);
      pushToast('success', `Welcome back, ${res.user.fullName.split(' ')[0]}.`);
      navigate(redirectTarget);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetMessage('');
    setResetLoading(true);
    try {
      const res = await api.resetPassword({
        email: resetEmail,
        phone: resetPhone,
        newPassword: resetPassword,
      });
      setResetMessage(res.message);
      setShowReset(false);
      setEmail(resetEmail);
      pushToast('success', res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white rounded-2xl border border-[#E6DFD5] p-7 sm:p-9 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-medium text-[#1C1B19]">Sign In</h1>
          <p className="text-sm text-[#6B645C]">
            Access your saved cart, delivery addresses, and order history.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-lg bg-[#FDF2F2] border border-[#F2CACA] text-xs text-[#8B3A3A]">
            {error}
          </div>
        )}

        {resetMessage && (
          <div className="p-3.5 rounded-lg bg-[#F2F7F3] border border-[#C8DEC9] text-xs text-[#2B5B35]">
            {resetMessage}
          </div>
        )}

        {!showReset ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#4A4540]">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-[#4A4540]">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setShowReset(true);
                  }}
                  className="text-xs text-[#8B5E3C] hover:text-[#1C1B19] cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Signing In...' : 'Login'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-[#1C1B19]">Reset Password</h2>
              <p className="text-xs text-[#6B645C]">
                Verify your account email and registered phone number to choose a new password.
              </p>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#4A4540]">Email Address</label>
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#4A4540]">
                Registered Phone Number
              </label>
              <input
                type="tel"
                required
                value={resetPhone}
                onChange={(e) => setResetPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#4A4540]">New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={resetPassword}
                onChange={(e) => setResetPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowReset(false)}
                className="flex-1 py-2.5 border border-[#DDD4C7] text-sm rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={resetLoading}
                className="flex-1 py-2.5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg cursor-pointer"
              >
                {resetLoading ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        )}

        <div className="pt-4 border-t border-[#F0EAE1] text-center text-sm text-[#6B645C]">
          New to FurnishFusion?{' '}
          <button
            type="button"
            onClick={() =>
              navigate(
                redirectTarget !== '/profile'
                  ? `/register?redirect=${encodeURIComponent(redirectTarget)}`
                  : '/register',
              )
            }
            className="font-semibold text-[#1C1B19] hover:text-[#8B5E3C] cursor-pointer"
          >
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const {route, navigate, loginSuccess, pushToast} = useStore();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const redirectTarget = getRedirectTarget(route);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.register({
        fullName,
        email,
        phone,
        password,
        confirmPassword,
      });
      await loginSuccess(res.user, res.token);
      pushToast('success', res.message);
      navigate(redirectTarget);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-2xl border border-[#E6DFD5] p-7 sm:p-9 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-medium text-[#1C1B19]">Create Account</h1>
          <p className="text-sm text-[#6B645C]">
            Join FurnishFusion for seamless checkout and order tracking.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-lg bg-[#FDF2F2] border border-[#F2CACA] text-xs text-[#8B3A3A]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#4A4540]">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Clara Montgomery"
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#4A4540]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#4A4540]">Phone Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 234-5678"
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#4A4540]">Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#4A4540]">Confirm Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#F0EAE1] text-center text-sm text-[#6B645C]">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() =>
              navigate(
                redirectTarget !== '/profile'
                  ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
                  : '/login',
              )
            }
            className="font-semibold text-[#1C1B19] hover:text-[#8B5E3C] cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}
