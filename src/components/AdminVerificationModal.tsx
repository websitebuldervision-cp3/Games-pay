import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, CheckCircle2, XCircle, Lock, RefreshCw, KeyRound } from 'lucide-react';
import { formatPhoneForDisplay } from '../utils/registration';
import { formatTZS } from '../utils/date';

interface AdminActivationRecord {
  payment_id: string;
  user_id: string;
  network: string;
  payer_phone: string;
  transaction_reference: string;
  amount_tzs: number;
  verification_status: 'Pending Verification' | 'Verified' | 'Rejected';
  verified_at: string | null;
  notes: string | null;
  payment_created_at: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  username: string;
  email: string;
  phone: string;
  account_status: 'Registered' | 'Pending Activation' | 'Active';
  external_registration_status: string;
  referral_code: string;
}

interface AdminVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdated?: () => void;
}

export const AdminVerificationModal: React.FC<AdminVerificationModalProps> = ({
  isOpen,
  onClose,
  onStatusUpdated,
}) => {
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [configured, setConfigured] = useState<boolean>(true);
  const [viaEnv, setViaEnv] = useState<boolean>(false);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState<AdminActivationRecord[]>([]);
  const [actionId, setActionId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { configured?: boolean; viaEnv?: boolean }) => {
        setConfigured(Boolean(data.configured));
        setViaEnv(Boolean(data.viaEnv));
      })
      .catch(() => {
        setError('Imeshindwa kuwasiliana na seva ya uthibitisho.');
      });
  }, [isOpen]);

  const fetchActivations = async (token: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/activations', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) setAdminToken(null);
        setError(data.error || 'Imeshindwa kupakia orodha.');
        return;
      }
      setRecords(Array.isArray(data.activations) ? data.activations : []);
    } catch {
      setError('Tatizo la mtandao wakati wa kupakia rekodi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && adminToken) {
      fetchActivations(adminToken);
    }
  }, [isOpen, adminToken]);

  if (!isOpen) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = configured ? '/api/admin/login' : '/api/admin/bootstrap';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Passcode si sahihi.');
        return;
      }
      setAdminToken(data.adminToken);
      setConfigured(true);
      setPasscode('');
    } catch {
      setError('Tatizo la mtandao. Jaribu tena.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (paymentId: string) => {
    if (!adminToken) return;
    setActionId(paymentId);
    setError(null);
    try {
      const res = await fetch(`/api/admin/activations/${paymentId}/verify`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Imeshindwa kuthibitisha malipo.');
        return;
      }
      await fetchActivations(adminToken);
      onStatusUpdated?.();
    } catch {
      setError('Hitilafu ya mtandao.');
    } finally {
      setActionId(null);
    }
  };

  const handleReject = async (paymentId: string) => {
    if (!adminToken) return;
    setActionId(paymentId);
    setError(null);
    try {
      const res = await fetch(`/api/admin/activations/${paymentId}/reject`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          notes: 'Kumbukumbu ya muamala haijalingana na malipo yaliyopokelewa.',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Imeshindwa kukataa rekodi.');
        return;
      }
      await fetchActivations(adminToken);
      onStatusUpdated?.();
    } catch {
      setError('Hitilafu ya mtandao.');
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
      <div className="fixed inset-0 -z-10" onClick={onClose} />

      <div className="relative w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-[#0b1126] border border-blue-500/40 shadow-2xl text-slate-100 overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-800 bg-[#0d1530]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-[#00BFFF]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                Uthibitisho wa Malipo ya Activation (Admin)
              </h2>
              <p className="text-xs text-slate-400">
                Thibitisha malipo halisi ya TSh 13,500 ili kubadili hali ya account kuwa Active.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Funga"
            className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white border border-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 font-medium">
              {error}
            </div>
          )}

          {!adminToken ? (
            <form onSubmit={handleAuthSubmit} className="max-w-sm mx-auto space-y-4 py-4">
              <div className="text-center space-y-1">
                <div className="w-11 h-11 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center mx-auto text-[#00BFFF] mb-2">
                  {configured ? <Lock className="w-5 h-5" /> : <KeyRound className="w-5 h-5" />}
                </div>
                <h3 className="text-sm font-bold text-white">
                  {configured
                    ? 'Ingia kama Msimamizi (Admin)'
                    : 'Weka Admin Passcode ya Kwanza'}
                </h3>
                <p className="text-xs text-slate-400">
                  {configured
                    ? viaEnv
                      ? 'Tumia ADMIN_PASSCODE iliyowekwa kwenye mipangilio ya seva.'
                      : 'Ingiza passcode yako ya msimamizi ili kuona rekodi za malipo.'
                    : 'Hakuna passcode iliyosetiwa bado. Weka passcode ya usalama (angalau herufi 6) kulinda jopo la uthibitisho.'}
                </p>
              </div>

              <div>
                <label
                  htmlFor="admin-passcode-input"
                  className="block text-xs font-semibold text-slate-300 mb-1.5"
                >
                  Admin Passcode
                </label>
                <input
                  id="admin-passcode-input"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Weka passcode..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b1a] border border-slate-700 focus:border-[#00BFFF] focus:outline-none text-sm text-white"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#007BFF] to-[#00BFFF] hover:brightness-110 text-white text-sm font-bold transition-all cursor-pointer disabled:opacity-60 min-h-[44px]"
              >
                {loading
                  ? 'Inakagua...'
                  : configured
                  ? 'Fungua Jopo la Uthibitisho'
                  : 'Hifadhi Passcode & Fungua'}
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-300">
                  Rekodi za Malipo ({records.length})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fetchActivations(adminToken)}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span>Onyesha Upya</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminToken(null)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                  >
                    Funga Kikao
                  </button>
                </div>
              </div>

              {records.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400 bg-[#080d20] rounded-xl border border-slate-800">
                  Bado hakuna rekodi ya malipo ya activation iliyowasilishwa.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {records.map((rec) => (
                    <div
                      key={rec.payment_id}
                      className="p-3.5 rounded-xl bg-[#080d20] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-white text-sm">
                            {rec.first_name} {rec.middle_name} {rec.last_name}
                          </span>
                          <span className="text-slate-400 font-mono">@{rec.username}</span>
                          <span className="text-slate-500">·</span>
                          <span className="font-mono text-[#00BFFF]">
                            {rec.transaction_reference}
                          </span>
                        </div>
                        <div className="text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span>{rec.network}</span>
                          <span>·</span>
                          <span>Simu: {formatPhoneForDisplay(rec.payer_phone)}</span>
                          <span>·</span>
                          <span className="font-bold text-white tabular-nums">
                            TSh {formatTZS(rec.amount_tzs)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <span>Hali ya Account:</span>
                          <strong
                            className={
                              rec.account_status === 'Active'
                                ? 'text-emerald-400'
                                : rec.account_status === 'Pending Activation'
                                ? 'text-amber-300'
                                : 'text-slate-300'
                            }
                          >
                            {rec.account_status}
                          </strong>
                          <span>·</span>
                          <span>Malipo: {rec.verification_status}</span>
                        </div>
                      </div>

                      {rec.verification_status === 'Pending Verification' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={actionId === rec.payment_id}
                            onClick={() => handleVerify(rec.payment_id)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer disabled:opacity-60 min-h-[38px]"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Thibitisha (Active)</span>
                          </button>
                          <button
                            type="button"
                            disabled={actionId === rec.payment_id}
                            onClick={() => handleReject(rec.payment_id)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-900/70 hover:bg-rose-800 text-rose-100 text-xs font-bold cursor-pointer disabled:opacity-60 min-h-[38px]"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Kataa</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
