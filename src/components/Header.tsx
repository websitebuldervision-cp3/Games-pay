import React from 'react';
import { Wallet, UserPlus, UserCheck } from 'lucide-react';
import type { PublicUserAccount } from '../utils/registration';

interface HeaderProps {
  onOpenWithdraw: () => void;
  onOpenAccount: () => void;
  onGoHome: () => void;
  currentUser: PublicUserAccount | null;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenWithdraw,
  onOpenAccount,
  onGoHome,
  currentUser,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#12122B]/95 backdrop-blur-md border-b border-slate-800/80 px-3.5 sm:px-6 py-2.5">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
          }}
          className="flex items-center gap-1 font-black text-xl sm:text-2xl tracking-tight whitespace-nowrap shrink-0"
        >
          <span className="text-white">TENO</span>
          <span className="text-[#00f0ff]">PLAY</span>
        </a>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAccount}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0c1530] hover:bg-[#132047] border border-[#00BFFF]/45 text-white text-xs font-bold transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            {currentUser ? (
              <>
                <UserCheck className="w-3.5 h-3.5 text-[#00BFFF]" />
                <span className="max-w-[110px] truncate">
                  {currentUser.username} · {currentUser.accountStatus}
                </span>
              </>
            ) : (
              <>
                <UserPlus className="w-3.5 h-3.5 text-[#00BFFF]" />
                <span>Fungua Account</span>
              </>
            )}
          </button>

          {/* Primary Action: Toa Pesa */}
          <button
            type="button"
            onClick={onOpenWithdraw}
            title="Gusa hapa kutoa pesa"
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#ff007a] to-[#e11d48] hover:brightness-110 text-white text-xs sm:text-sm font-bold shadow-md shadow-rose-950/40 transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Wallet className="w-4 h-4" />
            <span>Toa Pesa</span>
          </button>
        </div>

      </div>
    </header>
  );
};

