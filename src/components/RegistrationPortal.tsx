import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  UserCheck,
  LogOut,
  ExternalLink,
  MessageSquareText,
} from 'lucide-react';
import {
  ACTIVATION_AMOUNT_TZS,
  REFERRAL_CODE,
  REFERRAL_REGISTRATION_URL,
  formatPhoneForDisplay,
  generateRegistrationDetails,
} from '../utils/registration';
import type {
  ActivationPaymentInfo,
  PaymentNetworkName,
  PublicUserAccount,
} from '../utils/registration';
import {
  CUSTOMER_CARE_PHONE,
  CUSTOMER_CARE_SMS_URL,
} from '../data/games';
import { formatTZS } from '../utils/date';

export type PortalTab = 'register' | 'login' | 'activate';

interface ReferralNextStepInfo {
  mode: 'official_api_submitted' | 'verification_required' | 'redirect_for_consent_and_verification';
  nextUrl: string;
  message: string;
  requiresCaptchaOrOtp: boolean;
}

interface RegistrationPortalProps {
  initialTab: PortalTab;
  authToken: string | null;
  currentUser: PublicUserAccount | null;
  latestPayment: ActivationPaymentInfo | null;
  onAuthSuccess: (
    token: string,
    user: PublicUserAccount,
    payment: ActivationPaymentInfo | null
  ) => void;
  onUserUpdated: (user: PublicUserAccount, payment: ActivationPaymentInfo | null) => void;
  onLogout: () => Promise<void>;
  onBackHome: () => void;
  onRefreshAccount: () => Promise<void>;
}

const NETWORK_GUIDES: { name: PaymentNetworkName; dial: string }[] = [
  { name: 'M-Pesa', dial: '*150*00#' },
  { name: 'Tigo Pesa', dial: '*150*01#' },
  { name: 'Airtel Money', dial: '*150*60#' },
  { name: 'HaloPesa', dial: '*150*88#' },
  { name: 'Azam Pesa', dial: '*150*08#' },
];

export const RegistrationPortal: React.FC<RegistrationPortalProps> = ({
  initialTab,
  authToken,
  currentUser,
  latestPayment,
  onAuthSuccess,
  onUserUpdated,
  onLogout,
  onBackHome,
  onRefreshAccount,
}) => {
  const [activeTab, setActiveTab] = useState<PortalTab>(
    currentUser ? 'activate' : initialTab
  );

  // Simple 5-field Registration Form
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Duplicate check
  const [availability, setAvailability] = useState<{
    usernameAvailable: boolean;
    emailAvailable: boolean;
    phoneAvailable: boolean;
  }>({
    usernameAvailable: true,
    emailAvailable: true,
    phoneAvailable: true,
  });

  // Login Form
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Activation Payment Form
  const [selectedNetwork, setSelectedNetwork] = useState<PaymentNetworkName>('M-Pesa');
  const [payerPhone, setPayerPhone] = useState('');
  const [transactionReference, setTransactionReference] = useState('');

  // Referral link continuation state
  const [referralStep, setReferralStep] = useState<ReferralNextStepInfo | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [linkCopiedBanner, setLinkCopiedBanner] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formNotice, setFormNotice] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      setActiveTab('activate');
      if (!payerPhone) {
        setPayerPhone(formatPhoneForDisplay(currentUser.phone));
      }
    } else if (initialTab !== 'activate') {
      setActiveTab(initialTab);
    }
  }, [currentUser, initialTab]);

  const generated = useMemo(
    () => generateRegistrationDetails(firstName, middleName, lastName),
    [firstName, middleName, lastName]
  );

  // Automatic background duplicate check
  useEffect(() => {
    if (activeTab !== 'register') return;
    if (!generated.username && !generated.email && !phone.trim()) {
      setAvailability({
        usernameAvailable: true,
        emailAvailable: true,
        phoneAvailable: true,
      });
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams();
        if (generated.username) params.set('username', generated.username);
        if (generated.email) params.set('email', generated.email);
        if (phone.trim()) params.set('phone', phone.trim());

        const res = await fetch(`/api/auth/check-availability?${params.toString()}`);
        if (res.ok) {
          const data = (await res.json()) as {
            usernameAvailable: boolean;
            emailAvailable: boolean;
            phoneAvailable: boolean;
          };
          setAvailability(data);
        }
      } catch {
        // ignore transient errors
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [activeTab, generated.username, generated.email, phone]);

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleOpenReferralLink = async () => {
    if (currentUser) {
      try {
        await navigator.clipboard.writeText(currentUser.email);
        setLinkCopiedBanner(true);
        setTimeout(() => setLinkCopiedBanner(false), 3500);
      } catch {
        // ignore clipboard denial
      }
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormNotice(null);

    if (!availability.usernameAvailable || !availability.emailAvailable || !availability.phoneAvailable) {
      setFormError(
        'Taarifa hizi tayari zipo kwenye mfumo. Ingia (Login) au tumia majina/namba tofauti.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName,
          middleName,
          lastName,
          phone,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Imeshindwa kusajili. Kagua taarifa zako.');
        return;
      }

      setReferralStep(data.referralNextStep || null);
      onAuthSuccess(data.token, data.user, data.latestPayment ?? null);
      setActiveTab('activate');
      setPassword('');
    } catch {
      setFormError('Hitilafu ya mtandao. Jaribu tena.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormNotice(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: loginIdentifier,
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Taarifa za kuingia si sahihi.');
        return;
      }

      onAuthSuccess(data.token, data.user, data.latestPayment ?? null);
      setActiveTab('activate');
      setLoginPassword('');
    } catch {
      setFormError('Hitilafu ya mtandao wakati wa kuingia.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmExternalStep = async () => {
    if (!authToken) return;
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/account/confirm-external-registration', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ confirmedExternalCompletion: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Imeshindwa kuhifadhi uthibitisho.');
        return;
      }
      onUserUpdated(data.user, data.latestPayment ?? null);
      setFormNotice('Usajili wa Tenomixx umerekodiwa. Sasa activate account yako kwa TSh 13,500.');
    } catch {
      setFormError('Hitilafu ya mtandao.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleActivationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setFormError(null);
    setFormNotice(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/account/submit-activation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          network: selectedNetwork,
          payerPhone,
          transactionReference,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Imeshindwa kutuma kumbukumbu ya malipo.');
        return;
      }

      onUserUpdated(data.user, data.latestPayment ?? null);
      setTransactionReference('');
      setFormNotice(
        'Malipo yako yamewasilishwa (Pending Activation). Account itakuwa Active mara tu yatakapothibitishwa.'
      );
    } catch {
      setFormError('Hitilafu ya mtandao.');
    } finally {
      setSubmitting(false);
    }
  };

  const hasDuplicateBlocking =
    !availability.usernameAvailable || !availability.emailAvailable || !availability.phoneAvailable;

  return (
    <section
      aria-label="Usajili na Activation ya Account ya TENO PLAY"
      className="px-3.5 sm:px-6 py-5 max-w-2xl mx-auto w-full"
    >
      {/* Simple Top Bar */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0c1329] hover:bg-[#131e3f] border border-blue-500/30 text-xs font-bold text-slate-200 transition-colors cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4 text-[#00BFFF]" />
          <span>Rudi</span>
        </button>

        {currentUser ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#00BFFF] font-mono">
              @{currentUser.username}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer min-h-[36px]"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span>Toka</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setActiveTab(activeTab === 'register' ? 'login' : 'register');
            }}
            className="text-xs font-bold text-[#00BFFF] hover:underline cursor-pointer px-2 py-2"
          >
            {activeTab === 'register' ? 'Tayari una account? Ingia' : 'Fungua Account Mpya'}
          </button>
        )}
      </div>

      {formError && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-xl bg-rose-950/70 border border-rose-500/50 text-xs sm:text-sm text-rose-100 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      {formNotice && (
        <div className="mb-4 p-3 rounded-xl bg-blue-950/70 border border-[#00BFFF]/50 text-xs sm:text-sm text-blue-100 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#00BFFF] shrink-0 mt-0.5" />
          <span>{formNotice}</span>
        </div>
      )}

      {/* 1. CLEAN REGISTRATION LANDING PAGE */}
      {!currentUser && activeTab === 'register' && (
        <div className="rounded-2xl bg-gradient-to-b from-[#0f1836] to-[#0a1024] border border-blue-500/35 shadow-2xl overflow-hidden">
          <div className="px-5 py-5 sm:px-7 border-b border-blue-500/20 bg-[linear-gradient(135deg,rgba(0,123,255,0.20),rgba(0,191,255,0.06))]">
            <h1 className="text-xl sm:text-2xl font-black text-white leading-tight text-balance">
              Fungua Account Yako ya Kucheza Games na Kulipwa
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
              Jisajili kwa kujaza taarifa zako, kisha activate account yako kwa TSh 13,500 ili kupata account yako active.
            </p>
          </div>

          <form onSubmit={handleRegisterSubmit} className="p-5 sm:p-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="reg-first-name"
                  className="block text-xs font-bold text-slate-200 mb-1"
                >
                  First Name
                </label>
                <input
                  id="reg-first-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={50}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Peter"
                  autoComplete="given-name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b1a] border border-slate-700 focus:border-[#00BFFF] focus:ring-1 focus:ring-[#00BFFF] focus:outline-none text-sm text-white placeholder:text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-middle-name"
                  className="block text-xs font-bold text-slate-200 mb-1"
                >
                  Middle Name
                </label>
                <input
                  id="reg-middle-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={50}
                  value={middleName}
                  onChange={(e) => setMiddleName(e.target.value)}
                  placeholder="Jackson"
                  autoComplete="additional-name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b1a] border border-slate-700 focus:border-[#00BFFF] focus:ring-1 focus:ring-[#00BFFF] focus:outline-none text-sm text-white placeholder:text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-last-name"
                  className="block text-xs font-bold text-slate-200 mb-1"
                >
                  Last Name
                </label>
                <input
                  id="reg-last-name"
                  type="text"
                  required
                  minLength={3}
                  maxLength={50}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="John"
                  autoComplete="family-name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b1a] border border-slate-700 focus:border-[#00BFFF] focus:ring-1 focus:ring-[#00BFFF] focus:outline-none text-sm text-white placeholder:text-slate-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="reg-phone"
                  className="block text-xs font-bold text-slate-200 mb-1"
                >
                  Phone Number
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0712 345 678"
                  autoComplete="tel"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b1a] border border-slate-700 focus:border-[#00BFFF] focus:ring-1 focus:ring-[#00BFFF] focus:outline-none text-sm text-white placeholder:text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-bold text-slate-200 mb-1"
                >
                  Password (herufi/namba 4+)
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showRegPassword ? 'text' : 'password'}
                    required
                    minLength={4}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Angalau herufi/namba 4"
                    autoComplete="new-password"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-[#070b1a] border border-slate-700 focus:border-[#00BFFF] focus:ring-1 focus:ring-[#00BFFF] focus:outline-none text-sm text-white placeholder:text-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword((v) => !v)}
                    aria-label={showRegPassword ? 'Ficha nenosiri' : 'Onyesha nenosiri'}
                    className="absolute inset-y-0 right-2.5 flex items-center text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Compact Auto-Generated Credentials Strip */}
            {(generated.username || generated.email) && (
              <div className="p-3 rounded-xl bg-[#070d22] border border-blue-500/30 text-xs space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-slate-400">Username: </span>
                    <strong className="font-mono text-white">{generated.username || '—'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Email: </span>
                    <strong className="font-mono text-[#00BFFF] break-all">
                      {generated.email || '—'}
                    </strong>
                  </div>
                </div>
                {hasDuplicateBlocking ? (
                  <div className="text-rose-400 font-semibold flex items-center gap-1 text-[11px]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {!availability.usernameAvailable
                        ? 'Username hii tayari ipo — tumia jina lingine au Ingia.'
                        : !availability.emailAvailable
                        ? 'Email hii tayari ipo — tumia majina mengine au Ingia.'
                        : 'Namba hii ya simu tayari imesajiliwa — Ingia kwenye account yako.'}
                    </span>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    Pendekezo la email ya usajili pekee (si akaunti mpya ya Gmail iliyoundwa).
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || hasDuplicateBlocking}
              className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#007BFF] to-[#00BFFF] hover:brightness-110 text-white text-sm sm:text-base font-black shadow-lg shadow-blue-900/40 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-h-[48px]"
            >
              <span>{submitting ? 'Inahifadhi...' : 'Jisajili & Endelea Kwenye Link'}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* 2. SIMPLE LOGIN VIEW */}
      {!currentUser && activeTab === 'login' && (
        <div className="max-w-md mx-auto rounded-2xl bg-gradient-to-b from-[#0f1836] to-[#0a1024] border border-blue-500/35 shadow-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-blue-500/20 bg-[linear-gradient(135deg,rgba(0,123,255,0.18),rgba(0,191,255,0.06))]">
            <h1 className="text-xl font-black text-white">Ingia Kwenye Account Yako</h1>
            <p className="text-xs text-slate-300 mt-1">
              Tazama hali yako (Registered, Pending Activation, au Active).
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-xs font-bold text-slate-200 mb-1"
              >
                Username, Email, au Namba ya Simu
              </label>
              <input
                id="login-identifier"
                type="text"
                required
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                placeholder="John au 0712345678"
                autoComplete="username"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b1a] border border-slate-700 focus:border-[#00BFFF] focus:outline-none text-sm text-white placeholder:text-slate-500"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-bold text-slate-200 mb-1"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Nenosiri lako"
                  autoComplete="current-password"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-[#070b1a] border border-slate-700 focus:border-[#00BFFF] focus:outline-none text-sm text-white placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((v) => !v)}
                  aria-label={showLoginPassword ? 'Ficha nenosiri' : 'Onyesha nenosiri'}
                  className="absolute inset-y-0 right-2.5 flex items-center text-slate-400 hover:text-white cursor-pointer"
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#007BFF] to-[#00BFFF] hover:brightness-110 text-white text-sm font-black shadow-lg transition-all cursor-pointer disabled:opacity-60 min-h-[46px]"
            >
              {submitting ? 'Inaingia...' : 'Ingia'}
            </button>
          </form>
        </div>
      )}

      {/* 3. STREAMLINED REFERRAL LINK CONTINUATION & ACCOUNT ACTIVATION PAGE */}
      {currentUser && (
        <div className="space-y-4">
          {/* Step 1: Go to Referral Link Manually with Auto-Generated Details Ready */}
          <div className="rounded-2xl bg-gradient-to-b from-[#0f1836] to-[#0a1024] border border-blue-500/40 p-5 sm:p-6 space-y-3.5 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#00BFFF]">
                <UserCheck className="w-4 h-4" />
                <span>Hatua ya 1: Endelea Kwenye Link (Referral {REFERRAL_CODE})</span>
              </div>
              <span
                className={`text-xs font-bold ${
                  currentUser.externalRegistrationStatus === 'verified_on_tenomixx'
                    ? 'text-emerald-400'
                    : 'text-amber-300'
                }`}
              >
                {currentUser.externalRegistrationStatus === 'verified_on_tenomixx'
                  ? '✓ Imekamilika'
                  : 'Endelea Manually Kwenye Link'}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {referralStep?.message ||
                'Username na Email yako zimetengenezwa kiotomatiki. Kwa sababu za usalama wa vivinjari na mfumo wa Tenomixx, tovuti ya nje haiwezi kujaza fomu yao moja kwa moja; gusa kila kisanduku hapa chini kunakili taarifa zako, kisha fungua link ya Tenomixx ubandike na uguse "Create account" mwenyewe.'}
            </p>

            {/* Quick 1-Tap Copy Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { key: 'username', label: 'Username', value: currentUser.username },
                { key: 'email', label: 'Email', value: currentUser.email },
                {
                  key: 'phone',
                  label: 'Simu',
                  value: formatPhoneForDisplay(currentUser.phone),
                },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => copyValue(item.key, item.value)}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#070b1a] hover:bg-[#0d1530] border border-slate-800 text-left cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-[10px] text-slate-400">{item.label} (Gusa kunakili)</div>
                    <div className="text-xs font-mono font-bold text-white truncate">
                      {item.value}
                    </div>
                  </div>
                  {copiedKey === item.key ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#00BFFF] shrink-0" />
                  )}
                </button>
              ))}
            </div>

            {linkCopiedBanner && (
              <div className="text-[11px] font-semibold text-emerald-300">
                ✓ Email imenakiliwa — bandika taarifa zako kwenye ukurasa wa Tenomixx kisha uguse Create account.
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
              <a
                href={referralStep?.nextUrl || REFERRAL_REGISTRATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleOpenReferralLink}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#007BFF] to-[#00BFFF] hover:brightness-110 text-white text-xs sm:text-sm font-black shadow-md transition-all cursor-pointer min-h-[44px]"
              >
                <span>Fungua Link ya Usajili (Tenomixx)</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              {currentUser.externalRegistrationStatus !== 'verified_on_tenomixx' && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmExternalStep}
                  className="px-4 py-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold cursor-pointer min-h-[44px]"
                >
                  ✓ Nimeshamaliza Kwenye Link
                </button>
              )}
            </div>
          </div>

          {/* Step 2: Clean Account Activation Page */}
          <div className="rounded-2xl bg-gradient-to-b from-[#0f1836] to-[#0a1024] border border-blue-500/35 shadow-2xl overflow-hidden">
            <div className="px-5 py-5 sm:px-6 border-b border-blue-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  Activate Account Yako
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                  Activate account yako kwa TSh {formatTZS(ACTIVATION_AMOUNT_TZS)} ili kupata account yako active na kufungua huduma za earning.
                </p>
              </div>
              <div className="shrink-0 px-3.5 py-2 rounded-xl bg-[#070d22] border border-blue-500/40 text-center">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Ada</div>
                <div className="text-base font-black text-[#00BFFF] font-mono tabular-nums">
                  TSh {formatTZS(ACTIVATION_AMOUNT_TZS)}
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              {/* Clean 3-Stage Status Bar */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-bold">
                  <span className="text-slate-400">Hali:</span>
                  <span
                    className={`inline-flex items-center gap-1 ${
                      currentUser.accountStatus === 'Active'
                        ? 'text-emerald-400'
                        : currentUser.accountStatus === 'Pending Activation'
                        ? 'text-amber-300'
                        : 'text-[#00BFFF]'
                    }`}
                  >
                    {currentUser.accountStatus === 'Active' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : currentUser.accountStatus === 'Pending Activation' ? (
                      <Clock className="w-4 h-4" />
                    ) : (
                      <ShieldCheck className="w-4 h-4" />
                    )}
                    <span>{currentUser.accountStatus}</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onRefreshAccount}
                  className="text-xs font-bold text-[#00BFFF] hover:underline cursor-pointer"
                >
                  Sasisha Hali
                </button>
              </div>

              {currentUser.accountStatus === 'Active' ? (
                <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <div className="text-base font-black text-white">Account Yako Iko Active!</div>
                  <p className="text-xs text-slate-200">
                    Malipo yako yamethibitishwa. Sasa unaweza kucheza magemu na kupokea malipo.
                  </p>
                </div>
              ) : currentUser.accountStatus === 'Pending Activation' && latestPayment ? (
                <div className="p-4 rounded-xl bg-amber-950/35 border border-amber-400/50 space-y-2 text-xs">
                  <div className="font-extrabold text-amber-300 flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    <span>Pending Activation — Inasubiri Uthibitisho</span>
                  </div>
                  <p className="text-slate-200">
                    Muamala <strong>{latestPayment.transactionReference}</strong> ({latestPayment.network}) umehifadhiwa kwenye database. Account itakuwa <strong>Active</strong> mara tu malipo yakithibitishwa.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleActivationSubmit} className="space-y-3.5">
                  <div className="text-[11px] text-slate-300 bg-[#070b1a] border border-slate-800 rounded-xl p-3">
                    Lipa <strong>TSh {formatTZS(ACTIVATION_AMOUNT_TZS)}</strong> kupitia{' '}
                    {NETWORK_GUIDES.map((n) => `${n.name} (${n.dial})`).join(' · ')}, kisha ingiza Transaction ID yako hapa chini:
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      aria-label="Mtandao wa Malipo"
                      value={selectedNetwork}
                      onChange={(e) => setSelectedNetwork(e.target.value as PaymentNetworkName)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#070b1a] border border-slate-700 focus:border-[#00BFFF] focus:outline-none text-sm text-white"
                    >
                      {NETWORK_GUIDES.map((n) => (
                        <option key={n.name} value={n.name}>
                          {n.name}
                        </option>
                      ))}
                    </select>

                    <input
                      aria-label="Namba Iliyotuma Pesa"
                      type="tel"
                      required
                      value={payerPhone}
                      onChange={(e) => setPayerPhone(e.target.value)}
                      placeholder="Namba ya simu"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b1a] border border-slate-700 focus:border-[#00BFFF] focus:outline-none text-sm text-white"
                    />

                    <input
                      aria-label="Transaction Reference"
                      type="text"
                      required
                      minLength={6}
                      maxLength={40}
                      value={transactionReference}
                      onChange={(e) => setTransactionReference(e.target.value)}
                      placeholder="Transaction ID"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b1a] border border-slate-700 focus:border-[#00BFFF] focus:outline-none text-sm text-white font-mono uppercase"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#007BFF] to-[#00BFFF] hover:brightness-110 text-white text-sm font-black shadow-lg transition-all cursor-pointer disabled:opacity-60 min-h-[44px]"
                  >
                    {submitting
                      ? 'Inatuma...'
                      : `Thibitisha Malipo (TSh ${formatTZS(ACTIVATION_AMOUNT_TZS)})`}
                  </button>
                </form>
              )}

              <div className="pt-1 text-center">
                <a
                  href={CUSTOMER_CARE_SMS_URL}
                  className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
                >
                  <MessageSquareText className="w-3.5 h-3.5" />
                  <span>Msaada? Tuma SMS Customer Care ({CUSTOMER_CARE_PHONE})</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
