import React from 'react';
import { X, Wallet, AlertCircle, ShieldCheck, Clock } from 'lucide-react';
import { REGISTRATION_URL, REGISTRATION_FEE_TZS } from '../data/games';
import { formatTZS } from '../utils/date';
import type { WelcomeBonusState } from '../utils/welcomeBonus';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  bonusState: WelcomeBonusState;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  isOpen,
  onClose,
  bonusState,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="fixed inset-0 -z-10" onClick={onClose} />

      <div className="relative w-full max-w-sm rounded-2xl bg-gradient-to-b from-[#080e22] to-[#040714] border border-cyan-500/40 p-5 text-slate-100 shadow-[0_0_35px_rgba(0,240,255,0.25)] text-center max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Funga"
          className="absolute top-3 right-3 p-1.5 rounded-full bg-[#050a16] text-slate-400 hover:text-white border border-slate-700 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Wallet Icon */}
        <div className="w-12 h-12 rounded-xl bg-purple-950/80 border border-purple-500/40 flex items-center justify-center mx-auto mb-3 text-[#00f0ff] shadow-lg shadow-purple-900/30">
          <Wallet className="w-6 h-6" />
        </div>

        <h3 className="text-lg font-black text-white mb-1">
          Kutoa Pesa (Withdraw)
        </h3>
        
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#080f21] border border-emerald-500/40 text-emerald-400 font-mono text-xs font-bold mb-3">
          <span>
            Salio: TZS {formatTZS(bonusState.amountTZS)} · GB {bonusState.dataGB} ({bonusState.status})
          </span>
        </div>

        {/* Preserved Bonus History */}
        {bonusState.history.length > 0 && (
          <div className="p-3 rounded-xl bg-[#070d1f] border border-cyan-500/30 text-left mb-3 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#00f0ff]">
              Historia ya Bonasi Zako
            </div>
            {bonusState.history.map((item) => {
              const formattedDate = new Date(item.grantedAt).toLocaleDateString('sw-TZ', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 text-xs bg-[#0b132b] border border-slate-800 rounded-lg p-2"
                >
                  <div>
                    <div className="font-bold text-white">{item.title}</div>
                    <div className="text-[10px] text-slate-400">{formattedDate}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono font-extrabold text-emerald-400">
                      TSh {formatTZS(item.amountTZS)} + GB {item.dataGB}
                    </div>
                    <div className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300">
                      <Clock className="w-3 h-3" />
                      <span>{item.status}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Warning / Instruction in clear Swahili using 'reward' */}
        <div className="p-3 rounded-xl bg-[#091124] border border-amber-500/40 text-xs text-slate-200 mb-4 text-left space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Fungua Account Kutoa Bonasi &amp; Reward!</span>
          </div>
          <p className="leading-relaxed">
            Bonasi yako ya <strong>TSh {formatTZS(bonusState.amountTZS)}</strong> na <strong>GB {bonusState.dataGB}</strong> ipo <strong>{bonusState.status}</strong> kwenye salio lako. Ili kuitoa au kupokea <strong>reward</strong> kupitia M-Pesa, Tigo Pesa, HaloPesa, Azam Pesa au Airtel Money, fungua account yako kwanza.
          </p>
          <div className="text-[11px] text-amber-300 font-semibold pt-1 border-t border-slate-800">
            Ada ya Usajili wa Account: TSh {formatTZS(REGISTRATION_FEE_TZS)}
          </div>
        </div>

        {/* Direct Tenomixx Registration CTA */}
        <a
          href={REGISTRATION_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-black text-xs sm:text-sm text-white bg-gradient-to-r from-[#ff007a] via-[#e6006c] to-[#7928ca] hover:from-[#ff1a8c] hover:to-[#9333ea] shadow-[0_0_20px_rgba(255,0,122,0.5)] transition-all transform active:scale-95 cursor-pointer tracking-wide"
        >
          <span>↗ Gusa hapa fungua account yako</span>
        </a>

        <div className="text-[10px] text-slate-400 mt-3 flex items-center justify-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Mfumo rasmi uliolindwa na uthibitisho wa SMS</span>
        </div>

      </div>
    </div>
  );
};
