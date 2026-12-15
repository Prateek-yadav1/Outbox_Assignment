import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BellRing,
  Cpu,
  Gauge,
  MailCheck,
  Send,
  Sparkles,
} from 'lucide-react';
import { authApi, AuthProviders } from '../services/api';
import { useAuth } from '../context/AuthContext';

type AuthMode = 'login' | 'register';

export const LoginPage: React.FC = () => {
  const { user, loading, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [providers, setProviders] = useState<AuthProviders>({
    google: false,
    local: true,
    demo: true,
  });

  const errorParam = searchParams.get('error');

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    authApi
      .getProviders()
      .then(setProviders)
      .catch(() => {
        // Keep defaults if providers endpoint is unreachable
      });
  }, []);

  const handleLocalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      if (mode === 'register') {
        await authApi.register({ name, email, password });
      } else {
        await authApi.login({ email, password });
      }
      await refreshUser();
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Authentication failed. Please check your details.';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setFormError(null);
    setSubmitting(true);
    try {
      await authApi.demoLogin();
      await refreshUser();
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Demo login failed.';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = () => {
    if (!providers.google) {
      setFormError(
        'Google OAuth is not configured in backend/.env. Use email/password or Demo User below.'
      );
      return;
    }
    setRedirecting(true);
    window.location.href = authApi.getGoogleLoginUrl();
  };

  const displayError = formError || (errorParam ? errorParam.replace(/_/g, ' ') : null);

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#0F172A]">
      {/* Left Hero Showcase */}
      <div className="hidden lg:flex lg:col-span-7 relative overflow-hidden flex-col justify-between p-12 text-white">
        <div className="absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full bg-indigo-500/25 blur-[130px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[420px] h-[420px] rounded-full bg-fuchsia-500/15 blur-[130px] pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
            <Send className="w-5 h-5" />
          </div>
          <div>
            <span className="font-display font-bold text-xl tracking-tight text-white">
              PulseMail
            </span>
            <span className="block text-[11px] font-mono text-indigo-300 uppercase tracking-widest">
              Outbox Studio
            </span>
          </div>
        </div>

        <div className="relative z-10 max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
            BullMQ · Redis Lua · PostgreSQL · Elasticsearch
          </div>

          <h1 className="font-display text-5xl font-bold tracking-tight leading-[1.08] text-white">
            Orchestrate email delivery with{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-violet-300 to-fuchsia-300">
              zero guesswork.
            </span>
          </h1>

          <p className="text-slate-400 text-base leading-relaxed">
            Schedule delayed campaigns, enforce atomic per-sender hourly quotas, inspect live
            message payloads, and monitor every BullMQ worker from one workspace.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <Cpu className="w-5 h-5 text-indigo-400" />
              <div className="text-sm font-semibold text-white">Delayed Queue Engine</div>
              <div className="text-xs text-slate-400">
                BullMQ workers with configurable concurrency &amp; exponential backoff retries.
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <Gauge className="w-5 h-5 text-amber-400" />
              <div className="text-sm font-semibold text-white">Atomic Rate Limiting</div>
              <div className="text-xs text-slate-400">
                Redis Lua scripts prevent sender bursts and reschedule overflow automatically.
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <MailCheck className="w-5 h-5 text-emerald-400" />
              <div className="text-sm font-semibold text-white">Live Payload Inspector</div>
              <div className="text-xs text-slate-400">
                Inspect full email bodies, error traces, and Ethereal previews in one click.
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <BellRing className="w-5 h-5 text-fuchsia-400" />
              <div className="text-sm font-semibold text-white">Slack Alerting</div>
              <div className="text-xs text-slate-400">
                Real-time workspace notifications whenever a sender hits its hourly quota.
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs font-mono text-slate-500">
          PulseMail Outbox Studio · Transactional Outbox + Full-Text Search
        </div>
      </div>

      {/* Right Auth Panel */}
      <div className="lg:col-span-5 bg-[#F6F7FB] flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/90 p-8 space-y-6 shadow-xl shadow-slate-900/5">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white">
              <Send className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-lg text-slate-900">PulseMail</span>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {mode === 'login'
                ? 'Sign in to access your PulseMail workspace.'
                : 'Set up your workspace in seconds.'}
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setFormError(null);
              }}
              className={`py-2 rounded-lg transition ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setFormError(null);
              }}
              className={`py-2 rounded-lg transition ${
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          {displayError && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{displayError}</span>
            </div>
          )}

          <form onSubmit={handleLocalSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                minLength={mode === 'register' ? 6 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'At least 6 characters' : 'Enter your password'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-sm shadow-md shadow-indigo-500/20 transition disabled:opacity-60"
            >
              <span>
                {submitting
                  ? mode === 'register'
                    ? 'Creating account...'
                    : 'Signing in...'
                  : mode === 'register'
                    ? 'Create Account'
                    : 'Sign In'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="space-y-2.5">
            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200" />
              <span className="shrink mx-3 text-[10px] font-mono uppercase tracking-widest text-slate-400">
                instant access
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            {providers.demo && (
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={submitting || loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white font-semibold text-sm transition disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Continue as Demo User</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={redirecting || loading || submitting}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs transition disabled:opacity-60"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>
                {redirecting
                  ? 'Redirecting to Google...'
                  : providers.google
                    ? 'Continue with Google'
                    : 'Google Sign-In (Not Configured)'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
