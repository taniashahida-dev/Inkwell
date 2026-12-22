import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, BookOpen, Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import { ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const LoginPage: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: string } | null)?.from || '/';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError('Please enter your username/email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await login({ username: username.trim(), password });
      showToast(`Welcome back, ${user.display_name}!`, 'success');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemo = () => {
    setUsername('demo');
    setPassword('DemoPass123!');
    setError(null);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-xl border border-[#E5E2DB] bg-white p-6 sm:p-8">
        <div className="text-center">
          <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#14532D] text-white">
            <BookOpen className="h-5 w-5" />
          </span>
          <h1 className="font-editorial mt-4 text-3xl font-bold text-[#18181B]">Welcome back</h1>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            Sign in to publish, edit, and manage your articles.
          </p>
        </div>

        {from !== '/' && (
          <div className="mt-5 rounded-lg border border-[#E5E2DB] bg-[#FAF9F6] px-3.5 py-2.5 text-xs text-[#3F3F46]">
            Please sign in to continue to the requested page.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-sm text-[#991B1B]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="login-username" className="text-sm font-medium text-[#18181B]">
              Username or Email
            </label>
            <input
              id="login-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="you@example.com or username"
              className="mt-1.5 w-full rounded-lg border border-[#E5E2DB] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#6B7280] transition-colors focus:border-[#14532D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="text-sm font-medium text-[#18181B]">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-[#E5E2DB] bg-[#FAF9F6] py-2.5 pl-3.5 pr-10 text-sm text-[#18181B] placeholder:text-[#6B7280] transition-colors focus:border-[#14532D] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#6B7280] hover:bg-[#EAE7E0] hover:text-[#18181B]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#14532D] bg-[#14532D] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0F3F22] disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 rounded-lg border border-[#BBF7D0] bg-[#ECFDF3] p-3.5 text-xs text-[#14532D]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-semibold">Demo Account</p>
              <p className="mt-0.5 text-[#166534]">
                Username: <code className="font-mono font-semibold">demo</code> · Password:{' '}
                <code className="font-mono font-semibold">DemoPass123!</code>
              </p>
            </div>
            <button
              type="button"
              onClick={fillDemo}
              className="shrink-0 rounded-md border border-[#14532D] bg-white px-2.5 py-1 text-xs font-semibold text-[#14532D] transition-colors hover:bg-[#14532D] hover:text-white"
            >
              Use Demo
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-[#6B7280]">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-[#14532D] hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
};
