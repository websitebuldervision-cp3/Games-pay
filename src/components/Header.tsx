import React, { useState, useRef, useEffect } from 'react';
import { Menu, X, UserPlus, Gamepad2, Wallet, ExternalLink } from 'lucide-react';
import { REGISTRATION_URL } from '../data/games';

interface HeaderProps {
  onOpenWithdraw: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenWithdraw }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const handlePlayGamesClick = () => {
    setMenuOpen(false);
    const gamesSection = document.getElementById('michezo-ya-leo');
    if (gamesSection) {
      gamesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleWithdrawClick = () => {
    setMenuOpen(false);
    onOpenWithdraw();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#12122B]/95 backdrop-blur-md border-b border-slate-800/80 px-3 sm:px-6 py-2.5">
      <div
        ref={menuContainerRef}
        className="relative max-w-5xl mx-auto flex items-center justify-between gap-2.5 sm:gap-4"
      >
        {/* Left Group: Menu Trigger + Brand Wordmark */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="top-site-menu"
            aria-label={menuOpen ? 'Funga menyu' : 'Fungua menyu'}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer active:scale-95 min-h-[40px] shrink-0 ${
              menuOpen
                ? 'bg-[#00f0ff]/15 border-[#00f0ff]/70 text-[#00f0ff]'
                : 'bg-[#1a1a3d] hover:bg-[#232350] border-slate-700/80 text-white'
            }`}
          >
            {menuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
            <span className="hidden xs:inline">Menyu</span>
          </button>

          <a
            href="/"
            className="flex items-center gap-1 font-black text-lg sm:text-2xl tracking-tight whitespace-nowrap shrink-0"
          >
            <span className="text-white">TENO</span>
            <span className="text-[#00f0ff]">PLAY</span>
          </a>
        </div>

        {/* Right Primary Highlighted CTA: Create account (Pink with glowing green aura) */}
        <a
          href={REGISTRATION_URL}
          target="_blank"
          rel="noopener noreferrer"
          title="Gusa hapa kutengeneza akaunti yako"
          className="create-account-glow inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#ff007a] via-[#ff2b8d] to-[#e11d74] hover:brightness-110 text-white text-xs sm:text-sm font-extrabold transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <UserPlus className="w-4 h-4 shrink-0 text-white drop-shadow" />
          <span>Create account</span>
        </a>

        {/* Dropdown Menu */}
        {menuOpen && (
          <nav
            id="top-site-menu"
            aria-label="Menyu kuu"
            className="absolute top-[calc(100%+10px)] left-0 w-72 max-w-[calc(100vw-24px)] rounded-2xl bg-[#0e1028]/98 backdrop-blur-xl border border-emerald-400/35 shadow-[0_18px_50px_rgba(0,0,0,0.75)] p-2.5 space-y-2 animate-in fade-in slide-in-from-top-2 duration-150"
          >
            {/* 1. Create account (Pink with glowing green aura -> direct link) */}
            <a
              href={REGISTRATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="create-account-glow flex items-center justify-between gap-2.5 w-full px-3.5 py-3 rounded-xl bg-gradient-to-r from-[#ff007a] via-[#ff2b8d] to-[#e11d74] hover:brightness-110 text-white text-sm font-extrabold transition-all active:scale-[0.98]"
            >
              <span className="flex items-center gap-2.5">
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>1. Create account</span>
              </span>
              <ExternalLink className="w-4 h-4 shrink-0 text-emerald-200" />
            </a>

            {/* 2. Play games */}
            <button
              type="button"
              onClick={handlePlayGamesClick}
              className="flex items-center gap-2.5 w-full px-3.5 py-3 rounded-xl bg-[#181b3d] hover:bg-[#222654] border border-cyan-500/25 hover:border-cyan-400/60 text-white text-sm font-bold text-left transition-all cursor-pointer active:scale-[0.98]"
            >
              <Gamepad2 className="w-4 h-4 shrink-0 text-[#00f0ff]" />
              <span>2. Play games</span>
            </button>

            {/* 3. Withdraw */}
            <button
              type="button"
              onClick={handleWithdrawClick}
              className="flex items-center gap-2.5 w-full px-3.5 py-3 rounded-xl bg-[#181b3d] hover:bg-[#222654] border border-amber-500/25 hover:border-amber-400/60 text-white text-sm font-bold text-left transition-all cursor-pointer active:scale-[0.98]"
            >
              <Wallet className="w-4 h-4 shrink-0 text-amber-300" />
              <span>3. Withdraw</span>
            </button>
          </nav>
        )}
      </div>
    </header>
  );
};
