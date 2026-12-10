'use client';

import type { Card } from '@/lib/types';

interface CardVisualProps {
  card: Card;
  selected?: boolean;
  onClick?: () => void;
}

export default function CardVisual({ card, selected, onClick }: CardVisualProps) {
  const isMint = card.theme === 'mint';
  const bg = isMint
    ? 'bg-gradient-to-br from-[#00d4b4] to-[#006b5a]'
    : 'bg-gradient-to-br from-primary-container to-primary';
  const textColor = isMint ? 'text-primary-container' : 'text-white';
  const labelColor = isMint ? 'text-primary-container/70' : 'text-white/70';
  const chipBg = isMint
    ? 'bg-white/30 backdrop-blur-md'
    : 'bg-gradient-to-br from-amber-200 to-amber-500';
  const highlight = isMint
    ? 'radial-gradient(circle at 70% 20%, rgba(255,255,255,0.2) 0%, transparent 60%)'
    : 'radial-gradient(circle at 20% 30%, rgba(255,255,255,0.05) 0%, transparent 50%)';

  return (
    <button
      type="button"
      onClick={onClick}
      className={
        `${bg} w-[340px] h-[210px] rounded-xl p-lg flex flex-col justify-between shadow-2xl relative cursor-pointer transition-all duration-300 hover:scale-[1.02] shrink-0 text-left ` +
        (selected ? 'ring-4 ring-secondary-fixed ring-offset-2 ring-offset-surface' : '')
      }
    >
      <div
        className="absolute inset-0 rounded-xl pointer-events-none"
        style={{ background: highlight }}
      />

      {card.frozen && (
        <div className="absolute inset-0 bg-white/30 backdrop-blur-sm rounded-xl flex items-center justify-center z-20">
          <div className="bg-white/90 px-4 py-2 rounded-full flex items-center gap-2 text-primary-container font-bold">
            <span className="material-symbols-outlined">ac_unit</span>
            FROZEN
          </div>
        </div>
      )}

      <div className="relative z-10 flex justify-between items-start w-full">
        <span className={`${textColor} font-bold tracking-widest text-lg`}>
          {card.brandName}
        </span>
        {card.type === 'virtual' ? (
          <span
            className={`${textColor} font-label-md text-label-md px-2 py-0.5 bg-white/20 rounded-full`}
          >
            Virtual
          </span>
        ) : (
          <span
            className={`material-symbols-outlined ${
              isMint ? 'text-primary-container' : 'text-secondary-container'
            }`}
          >
            contactless
          </span>
        )}
      </div>

      <div className="relative z-10 space-y-md">
        <div className={`w-12 h-9 ${chipBg} rounded-lg opacity-80`} />
        <div
          className={`${textColor} font-financial-data tracking-[0.2em] text-xl`}
        >
          {card.maskedPan}
        </div>
      </div>

      <div
        className={`relative z-10 flex justify-between items-end ${labelColor} font-label-md text-label-md w-full`}
      >
        <div className="text-left">
          <p className="uppercase text-[10px] mb-1">Card Holder</p>
          <p className={`${textColor} font-medium`}>{card.holder}</p>
        </div>
        <div className="text-right">
          <p className="uppercase text-[10px] mb-1">Expires</p>
          <p className={`${textColor} font-medium`}>{card.expiry}</p>
        </div>
      </div>
    </button>
  );
}
