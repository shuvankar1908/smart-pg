import React, { useState } from 'react';
import {
  Zap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Home,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function LoginPage() {
  const { signIn, signUp, loginAsDemo, resetPassword, updatePassword, isSupabase, supabaseConfigError } = useAuth();
  const { setCurrentPage, settings } = useApp();
  const { addToast } = useToast();

  const [authMode, setAuthMode] = useState(() => new URLSearchParams(window.location.search).get('mode') === 'reset' ? 'reset' : 'signin');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [fullName, setFullName] = useState('');
  const [roomNumber, setRoomNumber] = useState(settings?.roomNumber || '204');

  // Inline Validation Errors
  const [errorMsg, setErrorMsg] = useState('');

  // Password strength helper
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: '', color: 'bg-slate-200' };
    if (pass.length < 6) return { score: 1, label: 'Too short (min 6)', color: 'bg-rose-500' };
    const hasNum = /\d/.test(pass);
    const hasSpecial = /[^A-Za-z0-9]/.test(pass);
    if (pass.length >= 8 && hasNum && hasSpecial) {
      return { score: 3, label: 'Strong password', color: 'bg-emerald-500' };
    }
    if (pass.length >= 6 && (hasNum || hasSpecial)) {
      return { score: 2, label: 'Medium strength', color: 'bg-amber-500' };
    }
    return { score: 1, label: 'Weak', color: 'bg-rose-500' };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      if (authMode === 'signin') {
        await signIn(email, password);
        addToast('Signed in successfully! Welcome back.', 'success');
        setCurrentPage('dashboard');
      } else if (authMode === 'signup') {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name.');
        }
        const result = await signUp(email, password, fullName, roomNumber);
        if (result?.requiresEmailConfirmation) {
          setAuthMode('signin');
          addToast('Account created. Verify your email, then sign in.', 'info');
          return;
        }
        addToast('Account created! Welcome to Smart PG.', 'success');
        setCurrentPage('dashboard');
      } else if (authMode === 'forgot') {
        await resetPassword(email);
        addToast('Password reset instructions sent to your email!', 'info');
        setAuthMode('signin');
      } else if (authMode === 'reset') {
        if (password.length < 6) throw new Error('Password must be at least 6 characters.');
        if (password !== passwordConfirm) throw new Error('Passwords do not match.');
        await updatePassword(password);
        window.history.replaceState({}, '', window.location.pathname);
        addToast('Password updated successfully.', 'success');
        setCurrentPage('dashboard');
      }
    } catch (err) {
      const message = err.message === 'Failed to fetch'
        ? 'Could not reach Supabase. Set VITE_SUPABASE_URL to the project URL (https://<project-ref>.supabase.co), not a dashboard page URL.'
        : err.message || 'Authentication failed. Please verify credentials.';
      setErrorMsg(message);
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async () => {
    try {
      await loginAsDemo('Aman Sharma (Student)', 'aman.student@smartpg.local');
      addToast('Logged in with Demo Student Account!', 'success');
      setCurrentPage('dashboard');
    } catch (err) {
      addToast(err.message || 'Demo login failed.', 'error');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8 animate-fadeIn">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xl">
        {/* Left Side: Brand & Feature Showcase (5 cols on lg) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-brand-600 via-brand-700 to-navy-950 p-8 text-white flex flex-col justify-between relative overflow-hidden">
          {/* Subtle Background Glow */}
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-brand-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-sky-400/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-white text-brand-600 flex items-center justify-center shadow-md font-black">
                <Zap className="w-6 h-6 fill-current" />
              </div>
              <div>
                <h2 className="font-extrabold text-lg tracking-tight">Smart PG</h2>
                <p className="text-[11px] text-brand-200 uppercase tracking-wider font-semibold">Electricity Management</p>
              </div>
            </div>

            <div className="pt-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-white border border-white/20 mb-3">
                <GraduationCap className="w-3.5 h-3.5 text-amber-300" /> College Semester Project
              </span>
              <h3 className="text-2xl font-black leading-tight text-white">
                Fair, transparent electricity tracking for your room.
              </h3>
              <p className="text-xs text-brand-100 mt-2 leading-relaxed">
                Log appliances, predict monthly utility bills, and split expenses equitably among roommates with zero arguments.
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex items-center gap-2.5 text-xs text-brand-100">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Audited appliance wattage calculations</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-brand-100">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Equal, Usage & Custom % bill splitting</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-brand-100">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Budget warning alerts at 75%, 90% and 100%</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-8 mt-8 border-t border-white/15 text-[11px] text-brand-200 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Secured with RLS
            </span>
            <span className="font-mono text-white font-bold">Room {settings?.roomNumber || '204'}</span>
          </div>
        </div>

        {/* Right Side: Interactive Login / Signup Form (7 cols on lg) */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            {/* Mode Switch Tabs */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => { setAuthMode('signin'); setErrorMsg(''); }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                    authMode === 'signin'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode('signup'); setErrorMsg(''); }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                    authMode === 'signup'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Storage Mode Badge */}
              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                isSupabase
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300'
              }`}>
                {isSupabase ? 'Supabase Auth' : 'Demo Only · No Accounts'}
              </span>
            </div>

            {!isSupabase && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200" role="status">
                {supabaseConfigError || 'Local Demo Mode does not create accounts or verify passwords. Use the one-click demo login, or configure Supabase for real sign-in and signup.'}
              </div>
            )}

            {/* Header Titles */}
            <div className="mb-6">
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {authMode === 'signin' && 'Sign in to Smart PG'}
                {authMode === 'signup' && 'Register Student Account'}
                {authMode === 'forgot' && 'Reset Your Password'}
                {authMode === 'reset' && 'Choose a New Password'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {authMode === 'signin' && 'Enter your student email and password to access your room dashboard.'}
                {authMode === 'signup' && 'Create your PG resident profile to manage appliances and split bills.'}
                {authMode === 'forgot' && 'Enter your registered email address to receive password recovery steps.'}
                {authMode === 'reset' && 'Enter and confirm the new password for your account.'}
              </p>
            </div>

            {/* Error Banner */}
            {errorMsg && (
              <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 dark:bg-rose-950/60 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span className="font-medium">{errorMsg}</span>
              </div>
            )}

            {/* Main Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name (Sign Up only) */}
              {authMode === 'signup' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Aman Sharma"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                    />
                  </div>
                </div>
              )}

              {/* Room Number (Sign Up only) */}
              {authMode === 'signup' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    PG Room / Flat Number
                  </label>
                  <div className="relative">
                    <Home className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={roomNumber}
                      onChange={(e) => setRoomNumber(e.target.value)}
                      placeholder="e.g. 204 or B-302"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                    />
                  </div>
                </div>
              )}

              {/* Email Address */}
              {authMode !== 'reset' && <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@hostel.edu or gmail.com"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                  />
                </div>
              </div>}

              {/* Password Field with Show/Hide Toggle */}
              {authMode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Password
                    </label>
                    {authMode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => { setAuthMode('forgot'); setErrorMsg(''); }}
                        className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Password Strength Indicator (Sign Up) */}
                  {authMode === 'signup' && password.length > 0 && (
                    <div className="mt-2 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Password strength:</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{strength.label}</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex gap-1">
                        <div className={`h-full flex-1 rounded-full ${strength.score >= 1 ? strength.color : 'bg-slate-200 dark:bg-slate-700'}`} />
                        <div className={`h-full flex-1 rounded-full ${strength.score >= 2 ? strength.color : 'bg-slate-200 dark:bg-slate-700'}`} />
                        <div className={`h-full flex-1 rounded-full ${strength.score >= 3 ? strength.color : 'bg-slate-200 dark:bg-slate-700'}`} />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {authMode === 'reset' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none dark:text-white"
                  />
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-md shadow-brand-500/25 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>
                      {authMode === 'signin' && 'Sign In to Dashboard'}
                      {authMode === 'signup' && 'Create Resident Account'}
                      {authMode === 'forgot' && 'Send Recovery Email'}
                      {authMode === 'reset' && 'Update Password'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Back to sign in if in forgot password mode */}
            {(authMode === 'forgot' || authMode === 'reset') && (
              <button
                type="button"
                onClick={() => {
                  window.history.replaceState({}, '', window.location.pathname);
                  setAuthMode('signin');
                }}
                className="w-full text-center text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline mt-4"
              >
                ← Back to Sign In
              </button>
            )}
          </div>

          {/* Quick Demo Mode Bypass / Presets */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                For College Presentation & Demo
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
                No setup needed
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={handleQuickDemoLogin}
                className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>1-Click Student Demo Login</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEmail('aman.pg@example.com');
                  setPassword('student123');
                  addToast('Autofilled demo student credentials!', 'info');
                }}
                className="py-2.5 px-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 text-slate-600 dark:text-slate-400 text-xs font-semibold border border-slate-200 dark:border-slate-800 transition"
              >
                Autofill Credentials
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
