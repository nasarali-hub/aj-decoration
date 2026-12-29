import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const AdminLoginPage: React.FC = () => {
  const { user, loading, isConfigured, signIn, sendPasswordReset } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  const from =
    (location.state as { from?: string } | null)?.from || '/admin';

  if (!loading && isConfigured && user) {
    return <Navigate to={from} replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await signIn(email, password);
      if (error) {
        setErrorMsg(error);
      } else {
        toast.success('Welcome back!', 'Signed into AJ Decoration Admin.');
        navigate(from, { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResetSent(false);
    if (!email.trim()) {
      setErrorMsg('Please enter your admin email address first.');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await sendPasswordReset(email);
      if (error) {
        setErrorMsg(error);
      } else {
        setResetSent(true);
        toast.success('Reset link sent', 'Check your email inbox to reset your password.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#111111] px-4 py-12 text-[#FAF8F5]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(201,162,77,0.14),transparent_42%),radial-gradient(circle_at_80%_80%,rgba(211,47,47,0.12),transparent_42%)]" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D8D1C6] transition hover:text-[#DFC37E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to website
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#C9A24D]/35 bg-[#C9A24D]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#DFC37E]">
            <ShieldCheck className="h-3 w-3" />
            Protected Portal
          </span>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#C9A24D]/35 bg-[#FAF8F5] text-[#111111] shadow-2xl">
          <div className="border-b border-[#C9A24D]/25 bg-white px-7 py-6 text-center">
            <div className="flex justify-center">
              <BrandLogo variant="dark" />
            </div>
            <h1 className="mt-4 font-serif text-2xl font-semibold text-[#111111]">
              {mode === 'login' ? 'Admin Login' : 'Reset Password'}
            </h1>
            <p className="mt-1 text-xs text-[#6E6254]">
              {mode === 'login'
                ? 'Manage event photos, customer reviews, and booking inquiries.'
                : 'Enter your registered admin email to receive a password reset link.'}
            </p>
          </div>

          <div className="p-7">
            {/* Unconfigured Supabase Setup Notice */}
            {!isConfigured && (
              <div className="mb-5 rounded-2xl border border-amber-500/40 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-semibold">Supabase Auth is not configured yet</p>
                    <p className="mt-1 text-amber-900/90">
                      For security, no admin credentials are hardcoded in the frontend.
                      Copy <code className="rounded bg-amber-100 px-1 py-0.5">.env.example</code>{' '}
                      to <code className="rounded bg-amber-100 px-1 py-0.5">.env</code>, add{' '}
                      <code className="rounded bg-amber-100 px-1 py-0.5">VITE_SUPABASE_URL</code>{' '}
                      and{' '}
                      <code className="rounded bg-amber-100 px-1 py-0.5">VITE_SUPABASE_ANON_KEY</code>,
                      run <code className="rounded bg-amber-100 px-1 py-0.5">supabase/schema.sql</code>,
                      and create your first admin user in Supabase Auth.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-[#D32F2F]/35 bg-[#D32F2F]/8 px-4 py-3 text-xs font-medium text-[#B71C1C]"
              >
                {errorMsg}
              </div>
            )}

            {resetSent && (
              <div className="mb-4 rounded-xl border border-emerald-600/30 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
                If an account exists for <strong>{email}</strong>, a password reset link
                has been sent.
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
                  >
                    Email Address
                  </label>
                  <div className="relative mt-1.5">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#888]" />
                    <input
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@ajdecoration.com"
                      className="w-full rounded-xl border border-[#111111]/15 bg-white py-3 pl-10 pr-4 text-sm text-[#111111] placeholder:text-[#9C9488] focus:border-[#C9A24D] focus:outline-none focus:ring-2 focus:ring-[#C9A24D]/25"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setErrorMsg(null);
                        setResetSent(false);
                      }}
                      className="text-xs font-medium text-[#D32F2F] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#888]" />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-[#111111]/15 bg-white py-3 pl-10 pr-11 text-sm text-[#111111] placeholder:text-[#9C9488] focus:border-[#C9A24D] focus:outline-none focus:ring-2 focus:ring-[#C9A24D]/25"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#777] hover:text-[#111111]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !isConfigured}
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D32F2F] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#B71C1C] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {submitting ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                  <span>{submitting ? 'Signing in…' : 'Sign In to Dashboard'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
                  >
                    Admin Email
                  </label>
                  <div className="relative mt-1.5">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#888]" />
                    <input
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@ajdecoration.com"
                      className="w-full rounded-xl border border-[#111111]/15 bg-white py-3 pl-10 pr-4 text-sm text-[#111111] focus:border-[#C9A24D] focus:outline-none focus:ring-2 focus:ring-[#C9A24D]/25"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !isConfigured}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#D32F2F] disabled:opacity-55"
                >
                  {submitting ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <KeyRound className="h-4 w-4" />
                  )}
                  <span>{submitting ? 'Sending link…' : 'Send Reset Link'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                    setResetSent(false);
                  }}
                  className="w-full text-center text-xs font-medium text-[#6E6254] hover:text-[#111111]"
                >
                  ← Back to Sign In
                </button>
              </form>
            )}
          </div>
        </div>

        <p className="mt-6 text-center text-[11px] text-[#9D9589]">
          AJ Decoration (AJ Events) • Authorized Administrator Access Only
        </p>
      </div>
    </div>
  );
};
