import React, { useState, useRef, useEffect } from 'react';
import { Headphones, Users, X, ExternalLink, MessageSquareText } from 'lucide-react';
import {
  CUSTOMER_CARE_PHONE,
  CUSTOMER_CARE_SMS_URL,
  WHATSAPP_CHANNEL_URL,
} from '../data/games';

// Official WhatsApp glyph SVG
const RealWhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M16.004 3.2c-7.072 0-12.804 5.732-12.804 12.804 0 2.256.588 4.456 1.708 6.396L3.096 28.8l6.556-1.72a12.748 12.748 0 0 0 6.352 1.676h.004c7.072 0 12.804-5.732 12.804-12.804 0-3.42-1.332-6.636-3.752-9.056a12.72 12.72 0 0 0-9.056-3.696zm0 23.396h-.004a10.6 10.6 0 0 1-5.404-1.48l-.388-.232-3.892 1.02 1.04-3.792-.252-.4a10.568 10.568 0 0 1-1.624-5.708c0-5.864 4.772-10.636 10.64-10.636 2.84 0 5.512 1.108 7.516 3.116a10.568 10.568 0 0 1 3.112 7.52c0 5.868-4.772 10.592-10.744 10.592zm5.832-7.96c-.32-.16-1.892-.932-2.184-1.04-.292-.108-.504-.16-.716.16-.212.32-.824 1.04-1.012 1.252-.188.212-.372.24-.692.08-.32-.16-1.348-.496-2.568-1.584-.948-.848-1.588-1.892-1.776-2.212-.188-.32-.02-.492.14-.652.144-.144.32-.372.48-.56.16-.188.212-.32.32-.532.108-.212.052-.4-.028-.56-.08-.16-.716-1.728-.98-2.364-.26-.62-.52-.536-.716-.548-.184-.008-.396-.012-.608-.012-.212 0-.56.08-.852.4-.292.32-1.12 1.092-1.12 2.664s1.148 3.092 1.308 3.304c.16.212 2.256 3.444 5.468 4.828.764.332 1.36.528 1.824.676.768.244 1.464.208 2.016.128.616-.092 1.892-.772 2.16-1.52.264-.748.264-1.388.184-1.52-.076-.132-.292-.212-.612-.372z" />
  </svg>
);

const TAG_VISIBLE_MS = 1800; // Stays visible ~1.8 seconds (within 1.5s - 2s)
const TAG_HIDDEN_MS = 7000;  // Disappears for 7 seconds then returns again

export const WhatsAppButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showLabel, setShowLabel] = useState(true);
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    let isCancelled = false;

    const runCycle = (currentlyVisible: boolean) => {
      if (isCancelled) return;
      const delay = currentlyVisible ? TAG_VISIBLE_MS : TAG_HIDDEN_MS;
      timeoutId = setTimeout(() => {
        if (isCancelled) return;
        const nextVisible = !currentlyVisible;
        setShowLabel(nextVisible);
        runCycle(nextVisible);
      }, delay);
    };

    // Start visible for ~1.8s, then hide for 7s, repeating continuously
    runCycle(true);

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <aside
      ref={containerRef}
      aria-label="Huduma kwa Wateja"
      className="fixed bottom-12 right-3 sm:bottom-14 sm:right-5 z-50 flex flex-col items-end gap-2.5"
    >
      {/* 2-Option Popup Menu when Customer Care button is clicked */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Chagua huduma"
          className="w-[calc(100vw-24px)] max-w-[300px] rounded-2xl bg-[#0b1224]/98 backdrop-blur-xl border border-emerald-400/45 shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-3 text-left animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800">
            <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider">
              Gusa hapa kuchagua
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Funga"
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2">
            {/* Option 1: Join TENO PLAY Channel */}
            <a
              href={WHATSAPP_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#101a34] hover:bg-[#162447] border border-cyan-500/30 hover:border-cyan-400/60 transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0 text-[#00f0ff] mt-0.5">
                <Users className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-white group-hover:text-[#00f0ff] leading-snug">
                  1: Kujiunga na chanel ya TENO PLAY
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                  <span>Gusa hapa kujiunga</span>
                  <ExternalLink className="w-3 h-3" />
                </div>
              </div>
            </a>

            {/* Option 2: Customer Care via Normal SMS */}
            <a
              href={CUSTOMER_CARE_SMS_URL}
              onClick={() => setIsOpen(false)}
              className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#101a34] hover:bg-[#132924] border border-emerald-500/30 hover:border-emerald-400/60 transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0 text-emerald-400 mt-0.5">
                <Headphones className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-white group-hover:text-emerald-300 leading-snug">
                  2: Customer Care kwa msaada na maswali
                </div>
                <div className="text-[11px] text-emerald-400/90 font-mono mt-0.5 flex items-center gap-1">
                  <span>Tuma SMS: {CUSTOMER_CARE_PHONE}</span>
                  <MessageSquareText className="w-3 h-3" />
                </div>
              </div>
            </a>
          </div>
        </div>
      )}

      {/* Circular Real WhatsApp Button with Animated "CUSTOMER CARE" Tag directly ABOVE it */}
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-hidden={!showLabel || isOpen}
          className={`pointer-events-auto bg-[#071520]/95 border border-emerald-400/70 text-emerald-300 font-black text-[10px] px-2.5 py-1 rounded-full shadow-[0_0_16px_rgba(37,211,102,0.5)] uppercase tracking-wider whitespace-nowrap cursor-pointer transition-all duration-300 ${
            showLabel && !isOpen
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-2 scale-90 pointer-events-none'
          }`}
        >
          CUSTOMER CARE
        </button>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label="Msaada wa Huduma kwa Wateja"
          className="whatsapp-glow-ring w-14 h-14 rounded-full bg-gradient-to-br from-[#2ee675] via-[#25D366] to-[#16a34a] hover:brightness-110 text-white flex items-center justify-center transition-all duration-200 transform hover:scale-105 active:scale-95 border-2 border-emerald-200/80 cursor-pointer"
        >
          {isOpen ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <RealWhatsAppIcon className="w-8 h-8 text-white drop-shadow" />
          )}
        </button>
      </div>
    </aside>
  );
};
