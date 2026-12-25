import React, { useState } from 'react';
import { Gamepad2, Play, Clock } from 'lucide-react';
import { Game } from '../types/game';
import { formatTZS } from '../utils/date';

interface GameCardProps {
  game: Game;
  exchangeRate: number;
  onSelectGame: (game: Game) => void;
  index: number;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  exchangeRate,
  onSelectGame,
  index,
}) => {
  const [imageError, setImageError] = useState(false);
  const [fallbackError, setFallbackError] = useState(false);
  const rewardTZS = Math.min(27000, game.rewardTZS ?? Math.round(game.rewardUSD * exchangeRate));

  return (
    <div className="rounded-2xl bg-gradient-to-b from-[#13193a] to-[#0a0f26] border border-white/10 hover:border-cyan-400/55 overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 group shadow-[0_12px_28px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
      
      {/* Edge-to-edge Cover Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#080d1d]">
        {!imageError ? (
          <img
            src={game.image}
            alt={`${game.name} — Cheza na Kulipwa ${game.category} Game Tanzania | TENO PLAY`}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            loading="eager"
            decoding="sync"
            fetchPriority={index < 6 ? 'high' : 'auto'}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
          />
        ) : !fallbackError ? (
          <img
            src={game.image.replace('/images/', '/games/')}
            alt={game.name}
            loading="eager"
            decoding="sync"
            onError={() => setFallbackError(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#0f172a] to-[#1e1b4b] flex flex-col items-center justify-center p-3 text-center">
            <Gamepad2 className="w-8 h-8 text-[#00f0ff] mb-1" />
            <span className="text-xs font-bold text-slate-300 truncate max-w-full">{game.name}</span>
          </div>
        )}

        {/* Realistic subtle vignette fading cover art smoothly into card body */}
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#13193a]/90 via-[#13193a]/25 to-transparent pointer-events-none" />

        {/* Subtle Flagship Tag for top games */}
        {index === 0 && (
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-gradient-to-r from-[#ff007a] to-[#ff4d94] text-white text-[9px] font-black uppercase tracking-wider shadow-lg border border-white/25">
            #1 TOP
          </div>
        )}
        {index === 1 && (
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-gradient-to-r from-[#00D084] to-[#00A651] text-white text-[9px] font-black uppercase tracking-wider shadow-lg border border-white/25">
            #2 HOT
          </div>
        )}

        {/* Play Duration Badge */}
        <div className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#030712]/85 border border-amber-400/55 text-amber-300 text-[10px] font-extrabold font-mono tabular-nums backdrop-blur-md shadow-lg">
          <Clock className="w-3 h-3 shrink-0" />
          <span>{game.durationLabel}</span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-[10px] sm:text-[11px] font-semibold text-slate-400 truncate uppercase tracking-wider">
            {game.category}
          </div>

          <h3 className="text-xs sm:text-sm font-black text-white group-hover:text-[#00f0ff] transition-colors truncate mt-0.5">
            {game.name}
          </h3>

          <div className="mt-1.5 mb-2.5">
            <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              REWARD PER GAME:
            </div>
            <div className="text-[11px] sm:text-sm font-black text-[#00f0ff] font-mono tabular-nums tracking-tight mt-0.5 drop-shadow-[0_0_8px_rgba(0,240,255,0.28)]">
              {formatTZS(rewardTZS)} TSH
            </div>
          </div>
        </div>

        <button
          onClick={() => onSelectGame(game)}
          className="w-full py-2 px-3 rounded-xl font-black text-xs text-white bg-gradient-to-r from-[#ff1b6b] via-[#e11d74] to-[#a826f7] hover:brightness-110 shadow-[0_6px_18px_rgba(255,27,107,0.35),inset_0_1px_0_rgba(255,255,255,0.28)] transition-all transform active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider min-h-[40px]"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>PLAY GAME</span>
        </button>
      </div>

    </div>
  );
};
