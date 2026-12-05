import { useState } from 'react';
import { Check, Sparkles, Volume2 } from 'lucide-react';
import { CardItem } from '../types/game';
import { VocabFallbackSvg } from './VocabFallbackSvg';

interface GameCardProps {
  card: CardItem;
  index: number;
  isMismatch: boolean;
  isLocked: boolean;
  onSelect: (card: CardItem) => void;
  onSpeakWord?: (word: string) => void;
}

export function GameCard({
  card,
  index,
  isMismatch,
  isLocked,
  onSelect,
  onSpeakWord,
}: GameCardProps) {
  const [imgError, setImgError] = useState(false);

  const isRevealed = card.isFlipped || card.isMatched;
  const canClick = !isRevealed && !isLocked;

  const innerClasses = [
    'card-inner rounded-2xl',
    isRevealed ? 'is-flipped' : '',
    card.isMatched ? 'is-matched' : '',
    isMismatch ? 'is-mismatch' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="card-perspective w-full h-[175px] sm:h-[210px] lg:h-[236px]">
      <button
        type="button"
        onClick={() => canClick && onSelect(card)}
        disabled={!canClick && !card.isMatched}
        aria-label={
          isRevealed
            ? card.type === 'image'
              ? `Thẻ hình ${card.word}`
              : `Thẻ từ ${card.word}`
            : `Thẻ úp số ${index + 1}`
        }
        aria-pressed={isRevealed}
        className={`group relative w-full h-full rounded-2xl text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400 ${
          canClick ? 'cursor-pointer' : 'cursor-default'
        }`}
      >
        <div className={innerClasses}>
          {/* CARD BACK (Face Down) */}
          <div
            className={`card-face rounded-2xl border-2 border-sky-300 bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 p-3 shadow-md transition-transform duration-200 ${
              canClick
                ? 'group-hover:-translate-y-1 group-hover:shadow-xl group-active:scale-[0.98]'
                : ''
            }`}
          >
            <div className="relative flex h-full w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/40 bg-white/10">
              <span
                className="absolute top-2.5 left-3 font-mono text-sm sm:text-base font-bold text-white/90 tabular-nums"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-white/20 text-amber-300 shadow-inner">
                <Sparkles className="h-8 w-8 sm:h-9 sm:w-9" strokeWidth={2.2} />
              </div>
              <span className="mt-2 font-[var(--font-display)] text-sm sm:text-base font-semibold tracking-wide text-white/95">
                English Card
              </span>
            </div>
          </div>

          {/* CARD FRONT (Face Up) */}
          <div
            className={`card-face card-face-front rounded-2xl bg-white p-3 sm:p-4 flex flex-col items-center justify-center transition-shadow duration-200 ${
              card.isMatched
                ? 'border-4 border-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.16),0_10px_24px_-6px_rgba(16,185,129,0.28)]'
                : isMismatch
                ? 'border-4 border-amber-500 shadow-[0_8px_20px_-6px_rgba(245,158,11,0.3)]'
                : 'border-2 border-sky-400 shadow-lg'
            }`}
          >
            {card.isMatched && (
              <span
                className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm"
                aria-label="Đã ghép đúng"
              >
                <Check className="h-4 w-4" strokeWidth={3} />
              </span>
            )}

            {card.type === 'image' ? (
              <div className="flex h-full w-full items-center justify-center p-1 sm:p-2">
                {card.imageUrl && !imgError ? (
                  <img
                    src={card.imageUrl}
                    alt={card.word}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="max-h-[135px] sm:max-h-[168px] lg:max-h-[188px] w-auto object-contain select-none"
                    draggable={false}
                  />
                ) : (
                  <VocabFallbackSvg fallbackKey={card.fallbackKey} label={card.word} />
                )}
              </div>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center px-2 text-center">
                <span className="font-[var(--font-display)] text-2xl sm:text-3xl lg:text-[2.15rem] font-bold tracking-tight text-slate-900 leading-tight select-none">
                  {card.word}
                </span>
                {card.isMatched && onSpeakWord && (
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSpeakWord(card.word);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        onSpeakWord(card.word);
                      }
                    }}
                    title="Nghe phát âm"
                    aria-label={`Nghe phát âm ${card.word}`}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Listen</span>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </button>
    </div>
  );
}
