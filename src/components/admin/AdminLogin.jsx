import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';
import { ADMIN_DEMO_EMAIL, ADMIN_DEMO_PASSWORD, useStore } from '../../context/StoreContext';

export function AdminLogin() {
  const { loginAdmin, setActiveView } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both your Admin Email / Store ID and Password.');
      return;
    }
    const result = loginAdmin(email, password);
    if (!result.ok) {
      setError(result.error);
    } else {
      setError('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFillDemo = () => {
    setEmail(ADMIN_DEMO_EMAIL);
    setPassword(ADMIN_DEMO_PASSWORD);
    setError('');
  };

  const goBackToStore = () => {
    setActiveView('customer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-[#F0FDFA] via-slate-50 to-slate-100 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-md">
        {/* Back button */}
        <button
          type="button"
          onClick={goBackToStore}
          className="mb-6 inline-flex cursor-pointer touch-manipulation items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold text-teal-800 transition hover:bg-white hover:shadow-sm sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Customer Storefront
        </button>

        {/* Login Card */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-xl shadow-teal-900/5 ring-1 ring-slate-200/90">
          {/* Card Header */}
          <div className="bg-gradient-to-br from-teal-800 via-teal-700 to-emerald-700 px-6 py-7 text-center text-white sm:px-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 shadow-inner ring-1 ring-white/25">
              <Activity className="h-7 w-7 text-white" strokeWidth={2.5} />
            </div>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-100 ring-1 ring-white/20">
              <ShieldCheck className="h-3.5 w-3.5" />
              Authorized Access
            </div>
            <h1 className="mt-3 text-xl font-extrabold tracking-tight sm:text-2xl">
              Store Admin Portal Login
            </h1>
            <p className="mt-1 text-xs font-medium text-teal-100/90 sm:text-sm">
              Sign in to manage {STORE_CONFIG.brandName} inventory, OPD queue &amp; GST billing
            </p>
          </div>

          {/* Login Form */}
          <div className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Admin Email / Store ID
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="admin@medpulse.in"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-4 text-sm font-medium text-slate-900 transition placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter admin password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-11 text-sm font-medium text-slate-900 transition placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 ring-1 ring-red-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="flex w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-extrabold text-white shadow-md shadow-teal-900/15 transition hover:bg-teal-800 active:scale-[0.99]"
              >
                <KeyRound className="h-4 w-4" />
                Sign In to Admin Panel
              </button>
            </form>

            {/* Demo Access Credentials Info Card */}
            <div className="mt-6 rounded-2xl border border-teal-200/90 bg-[#F0FDFA] p-4">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                <Sparkles className="h-3.5 w-3.5" />
                Demo Access Credentials
              </div>
              <p className="mt-1 text-[11px] text-teal-800/80">
                Use these credentials to explore the live Store Owner dashboard:
              </p>

              <div className="mt-3 space-y-1.5 rounded-xl bg-white px-3.5 py-2.5 text-xs ring-1 ring-teal-200/70">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-500">Demo ID:</span>
                  <code className="rounded bg-slate-100 px-2 py-0.5 font-bold text-slate-900">
                    {ADMIN_DEMO_EMAIL}
                  </code>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-500">Password:</span>
                  <code className="rounded bg-slate-100 px-2 py-0.5 font-bold text-slate-900">
                    {ADMIN_DEMO_PASSWORD}
                  </code>
                </div>
              </div>

              <button
                type="button"
                onClick={handleFillDemo}
                className="mt-3 flex w-full cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-teal-300 bg-white px-3 py-2 text-xs font-bold text-teal-800 shadow-sm transition hover:bg-teal-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Fill Demo Credentials
              </button>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-[11px] text-slate-500">
          Session stays active while your tab is open. All data remains locally in your browser.
        </p>
      </div>
    </section>
  );
}
