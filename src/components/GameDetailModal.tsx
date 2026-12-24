import React, { useState, useEffect, useMemo } from 'react';
import { X, Clock, ShieldCheck, ExternalLink } from 'lucide-react';
import { Game } from '../types/game';
import { formatTZS } from '../utils/date';
import {
  REGISTRATION_URL,
  REGISTRATION_FEE_TZS,
  getPlayDurationOptions,
} from '../data/games';

interface GameDetailModalProps {
  game: Game | null;
  exchangeRate: number;
  onClose: () => void;
}

export const GameDetailModal: React.FC<GameDetailModalProps> = ({
  game,
  onClose,
}) => {
  const [imageError, setImageError] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  useEffect(() => {
    setImageError(false);
    setSelectedIndex(0);
  }, [game?.id]);

  const durationOptions = useMemo(() => {
    if (!game) return [];
    return getPlayDurationOptions(game);
  }, [game]);

  if (!game || durationOptions.length === 0) return null;

  const selectedOption = durationOptions[selectedIndex] || durationOptions[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      {/* Backdrop click to dismiss */}
      <div className="fixed inset-0 -z-10" onClick={onClose} />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-sm overflow-hidden rounded-2xl bg-gradient-to-b from-[#0b1230] to-[#060a1b] border border-cyan-500/40 shadow-[0_0_38px_rgba(0,240,255,0.22)] text-slate-100 p-4 sm:p-5 text-center max-h-[92vh] overflow-y-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Funga"
          className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-[#050a16]/90 text-slate-300 hover:text-white border border-slate-700 cursor-pointer shadow-md"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Game Cover */}
        <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#060b18] mb-3 border border-cyan-500/30">
          {!imageError ? (
            <img
              src={game.image}
              alt={`${game.name} — Cheza na Kulipwa | TENO PLAY`}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="sync"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <img
              src={game.image.replace('/images/', '/games/')}
              alt={game.name}
              loading="eager"
              decoding="sync"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="w-full h-full object-cover object-center"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#060a1b] via-transparent to-transparent pointer-events-none" />

          <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold text-[#00f0ff] bg-[#030712]/90 px-2 py-0.5 rounded-md border border-cyan-500/30 uppercase tracking-wider">
              {game.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-amber-300 bg-[#030712]/90 px-2 py-0.5 rounded-md border border-amber-400/40 font-mono">
              <Clock className="w-3 h-3" />
              <span>Hadi {formatTZS(game.rewardTZS)} TSH</span>
            </span>
          </div>
        </div>

        {/* Game Title */}
        <h2 className="text-xl font-black text-white mb-1">{game.name}</h2>
        <p className="text-xs font-bold text-amber-300 mb-3">
          Chagua dakika unayotaka kucheza gemu lako:
        </p>

        {/* 3 Duration Options: 5Min, 10Min, and Game's Max Tier (15Min / 25Min / ... / 1hr) */}
        <div className="grid grid-cols-3 gap-2 mb-3.5" role="radiogroup" aria-label="Chagua muda wa kucheza">
          {durationOptions.map((option, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={option.label}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedIndex(idx)}
                className={`flex flex-col items-center justify-center rounded-xl py-2.5 px-1.5 border transition-all cursor-pointer active:scale-95 ${
                  isSelected
                    ? 'bg-gradient-to-b from-[#00D084]/25 to-[#007BFF]/25 border-[#00ff88] text-white shadow-[0_0_16px_rgba(0,255,136,0.45)]'
                    : 'bg-[#101835] border-slate-700/80 text-slate-300 hover:border-cyan-400/60 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-1 text-xs font-black font-mono text-amber-300">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>{option.label}</span>
                </span>
                <span className="text-[11px] font-extrabold font-mono text-[#00f0ff] mt-1 tabular-nums">
                  {formatTZS(option.rewardTZS)}
                </span>
                <span className="text-[9px] font-bold text-slate-300 uppercase">
                  TSH
                </span>
              </button>
            );
          })}
        </div>

        {/* Security & Account Opening Notice tailored to selected duration & reward */}
        <div className="p-3.5 rounded-xl bg-[#0e1733] border border-cyan-500/35 text-xs sm:text-[13px] text-slate-200 leading-relaxed mb-4 text-center">
          <div className="inline-flex items-center gap-1.5 text-emerald-400 font-bold text-[11px] uppercase tracking-wider mb-1.5">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Ulinzi wa Pesa Zako</span>
          </div>
          <p>
            Ili kucheza game la <strong className="text-white">{game.name}</strong> kwa muda wa{' '}
            <strong className="text-amber-300 font-mono">{selectedOption.label}</strong> na kulipwa{' '}
            <strong className="text-[#00f0ff] font-bold">{formatTZS(selectedOption.rewardTZS)} TSH</strong>, inatakiwa ufungue akaunti kwa ajili ya ulinzi wa pesa zako.
          </p>

          <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] font-bold text-amber-300">
            Kufungua akaunti ni {formatTZS(REGISTRATION_FEE_TZS)} TSH pekee
          </div>
        </div>

        {/* Direct Tenomixx Registration Button — Pink surrounded by glowing green */}
        <a
          href={REGISTRATION_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="create-account-glow flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-xl font-black text-xs sm:text-sm text-white bg-gradient-to-r from-[#ff007a] via-[#ff2b8d] to-[#e11d74] hover:brightness-110 transition-all transform active:scale-95 cursor-pointer tracking-wide"
        >
          <span>Gusa hapa fungua akaunti</span>
          <ExternalLink className="w-4 h-4 shrink-0 text-emerald-200" />
        </a>
      </div>
    </div>
  );
};
