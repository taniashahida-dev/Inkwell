import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, BookOpen, Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
import { ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const RegisterPage: React.FC = () => {
  const { register, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const errors: Record<string, string> = {};
    if (username.trim().length < 3) {
      errors.username = 'Username must be at least 3 characters.';
    }
    if (!email.trim() || !email.includes('@')) {
      errors.email = 'Please enter a valid email address.';
    }
    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }
    if (password !== passwordConfirm) {
      errors.password_confirm = 'Passwords do not match.';
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const user = await register({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
        password_confirm: passwordConfirm,
      });
      showToast(`Account created! Welcome, ${user.display_name}.`, 'success');
      navigate('/');
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        setError(err.message);
      } else {
        setError('Unable to create account. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearField = (key: string) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-xl border border-[#E5E2DB] bg-white p-6 sm:p-8">
        <div className="text-center">
          <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#14532D] text-white">
            <BookOpen className="h-5 w-5" />
          </span>
          <h1 className="font-editorial mt-4 text-3xl font-bold text-[#18181B]">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            Join Inkwell to start publishing your own stories.
          </p>
        </div>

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
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-first" className="text-sm font-medium text-[#18181B]">
                First Name
              </label>
              <input
                id="reg-first"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Optional"
                className="mt-1.5 w-full rounded-lg border border-[#E5E2DB] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:border-[#14532D] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="reg-last" className="text-sm font-medium text-[#18181B]">
                Last Name
              </label>
              <input
                id="reg-last"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Optional"
                className="mt-1.5 w-full rounded-lg border border-[#E5E2DB] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:border-[#14532D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-username" className="text-sm font-medium text-[#18181B]">
              Username
            </label>
            <input
              id="reg-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                clearField('username');
              }}
              placeholder="Choose a unique username"
              className={`mt-1.5 w-full rounded-lg border bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:bg-white focus:outline-none ${
                fieldErrors.username
                  ? 'border-[#B91C1C]'
                  : 'border-[#E5E2DB] focus:border-[#14532D]'
              }`}
            />
            {fieldErrors.username && (
              <p className="mt-1 text-xs font-medium text-[#B91C1C]">{fieldErrors.username}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" className="text-sm font-medium text-[#18181B]">
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearField('email');
              }}
              placeholder="you@example.com"
              className={`mt-1.5 w-full rounded-lg border bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:bg-white focus:outline-none ${
                fieldErrors.email
                  ? 'border-[#B91C1C]'
                  : 'border-[#E5E2DB] focus:border-[#14532D]'
              }`}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs font-medium text-[#B91C1C]">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-password" className="text-sm font-medium text-[#18181B]">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearField('password');
                }}
                placeholder="At least 8 characters"
                className={`w-full rounded-lg border bg-[#FAF9F6] py-2.5 pl-3.5 pr-10 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:bg-white focus:outline-none ${
                  fieldErrors.password
                    ? 'border-[#B91C1C]'
                    : 'border-[#E5E2DB] focus:border-[#14532D]'
                }`}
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
            {fieldErrors.password && (
              <p className="mt-1 text-xs font-medium text-[#B91C1C]">{fieldErrors.password}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="text-sm font-medium text-[#18181B]">
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={passwordConfirm}
              onChange={(e) => {
                setPasswordConfirm(e.target.value);
                clearField('password_confirm');
              }}
              placeholder="Re-enter your password"
              className={`mt-1.5 w-full rounded-lg border bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#6B7280] focus:bg-white focus:outline-none ${
                fieldErrors.password_confirm
                  ? 'border-[#B91C1C]'
                  : 'border-[#E5E2DB] focus:border-[#14532D]'
              }`}
            />
            {fieldErrors.password_confirm && (
              <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                {fieldErrors.password_confirm}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#14532D] bg-[#14532D] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0F3F22] disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#6B7280]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#14532D] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
