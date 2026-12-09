import React, { useEffect, useState } from 'react';
import { Gift, Wifi, Coins, Clock } from 'lucide-react';
import { INITIAL_WELCOME_BONUS_GB, INITIAL_WELCOME_BONUS_TZS } from '../utils/welcomeBonus';
import { formatTZS } from '../utils/date';

interface WelcomeBonusPopupProps {
  isOpen: boolean;
  onEnterSite: () => void;
}

const POPUP_DURATION_MS = 5000;

export const WelcomeBonusPopup: React.FC<WelcomeBonusPopupProps> = ({
  isOpen,
  onEnterSite,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(5);

  useEffect(() => {
    if (!isOpen) return;

    setSecondsLeft(5);

    const countdownInterval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    const autoCloseTimer = setTimeout(() => {
      onEnterSite();
    }, POPUP_DURATION_MS);

    return () => {
      clearInterval(countdownInterval);
      clearTimeout(autoCloseTimer);
    };
  }, [isOpen, onEnterSite]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-bonus-heading"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
    >
      <div className="relative w-full max-w-sm rounded-2xl bg-gradient-to-b from-[#131d47] to-[#0a1026] border border-[#00BFFF]/60 shadow-[0_0_40px_rgba(0,191,255,0.35)] p-5 sm:p-6 text-center text-white">
        {/* Icon */}
        <div className="w-14 h-14 rounded-2xl bg-[linear-gradient(135deg,#00D084,#00A651)] flex items-center justify-center mx-auto mb-3 shadow-lg shadow-emerald-900/40">
          <Gift className="w-7 h-7 text-white" />
        </div>

        <h2
          id="welcome-bonus-heading"
          className="text-xl sm:text-2xl font-black text-white tracking-tight"
        >
          Hongera! Umepata Bonasi
        </h2>

        <p className="text-xs sm:text-sm text-slate-200 mt-1.5 leading-relaxed">
          Umepata bonasi ya kujiunga mara ya kwanza kwenye <strong className="text-[#00f0ff]">TENO PLAY</strong>:
        </p>

        {/* Reward Highlights */}
        <div className="grid grid-cols-2 gap-2.5 my-4">
          <div className="p-3 rounded-xl bg-[linear-gradient(135deg,#00BFFF,#007BFF)] text-white shadow-md">
            <Wifi className="w-5 h-5 mx-auto mb-1 text-white" />
            <div className="text-lg font-black tabular-nums">
              GB {INITIAL_WELCOME_BONUS_GB}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-white/90">
              Data Bonus
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[linear-gradient(135deg,#00D084,#00A651)] text-white shadow-md">
            <Coins className="w-5 h-5 mx-auto mb-1 text-white" />
            <div className="text-lg font-black tabular-nums">
              {formatTZS(INITIAL_WELCOME_BONUS_TZS)} TSH
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-white/90">
              Cash Bonus
            </div>
          </div>
        </div>

        {/* Pending Notice */}
        <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-amber-300 bg-amber-950/40 border border-amber-500/40 rounded-xl py-2 px-3 mb-4">
          <Clock className="w-4 h-4 shrink-0" />
          <span>Hali: Pending (Imeongezwa kwenye Balance yako)</span>
        </div>

        {/* Bottom CTA: Gusa hapa kuingia kwenye site */}
        <button
          type="button"
          onClick={onEnterSite}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#007BFF] to-[#00BFFF] hover:brightness-110 text-white text-sm font-black shadow-lg transition-all active:scale-95 cursor-pointer min-h-[44px]"
        >
          Gusa hapa kuingia kwenye site ({secondsLeft}s)
        </button>
      </div>
    </div>
  );
};
