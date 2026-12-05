import { CheckCircle2, Home, RotateCcw, Shuffle, Sparkles, AlertCircle } from 'lucide-react';
import { formatTimeMMSS } from '../data/lessons';
import { CardItem, StudentInfo } from '../types/game';
import { GameCard } from './GameCard';

export interface FeedbackBanner {
  type: 'match' | 'mismatch';
  message: string;
}

interface GameBoardProps {
  lessonTitle: string;
  sessionId: string;
  student: StudentInfo;
  cards: CardItem[];
  mismatchIds: string[];
  isLocked: boolean;
  score: number;
  matchedPairs: number;
  totalPairs: number;
  flips: number;
  elapsedSeconds: number;
  showTimer: boolean;
  feedback: FeedbackBanner | null;
  onSelectCard: (card: CardItem) => void;
  onSpeakWord: (word: string) => void;
  onRestart: () => void;
  onShuffle: () => void;
  onHome: () => void;
}

export function GameBoard({
  lessonTitle,
  sessionId,
  student,
  cards,
  mismatchIds,
  isLocked,
  score,
  matchedPairs,
  totalPairs,
  flips,
  elapsedSeconds,
  showTimer,
  feedback,
  onSelectCard,
  onSpeakWord,
  onRestart,
  onShuffle,
  onHome,
}: GameBoardProps) {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-4 sm:px-6 sm:py-6">
      {/* Compact Classroom Context Strip & Feedback Banner */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
          <span className="font-semibold text-slate-900">{student.studentName}</span>
          <span aria-hidden="true">·</span>
          <span>Lớp {student.studentClass}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate max-w-[260px] sm:max-w-xs">{lessonTitle}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-xs text-slate-500 tabular-nums">{sessionId}</span>
        </div>

        {/* Dynamic Feedback Zone (Reserved height so board never shifts) */}
        <div className="min-h-[40px] flex items-center justify-start sm:justify-end">
          {feedback ? (
            <div
              role="status"
              aria-live="polite"
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-base sm:text-lg font-bold transition-all duration-200 ${
                feedback.type === 'match'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-sm'
                  : 'bg-amber-100 text-amber-900 border border-amber-300 shadow-sm'
              }`}
            >
              {feedback.type === 'match' ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
              )}
              <span className="font-[var(--font-display)] tracking-wide">{feedback.message}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-500">
              <Sparkles className="h-4 w-4 text-sky-500" />
              <span>Nhấp vào 2 thẻ để tìm cặp hình ảnh và từ vựng tương ứng</span>
            </div>
          )}
        </div>
      </div>

      {/* Main 4x2 Card Grid */}
      <div
        className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6 rounded-3xl border border-slate-200/90 bg-white/80 p-4 sm:p-6 shadow-sm"
        aria-label="Bảng trò chơi 8 thẻ lật tìm cặp"
      >
        {cards.map((card, index) => (
          <GameCard
            key={card.cardId}
            card={card}
            index={index}
            isMismatch={mismatchIds.includes(card.cardId)}
            isLocked={isLocked}
            onSelect={onSelectCard}
            onSpeakWord={onSpeakWord}
          />
        ))}
      </div>

      {/* Bottom Scoreboard & Action Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        {/* Metrics: Score, Matched Pairs, Flips, Timer (Tabular Numerals) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          <div className="flex flex-col">
            <span className="text-xs font-medium text-slate-500">Điểm số</span>
            <span className="font-mono text-2xl font-bold text-sky-600 tabular-nums">
              {score}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-xs font-medium text-slate-500">Số cặp tìm được</span>
            <span className="font-mono text-2xl font-bold text-emerald-600 tabular-nums">
              {matchedPairs}/{totalPairs}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-xs font-medium text-slate-500">Số lượt lật</span>
            <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {flips}
            </span>
          </div>

          {showTimer && (
            <div className="flex flex-col">
              <span className="text-xs font-medium text-slate-500">Thời gian</span>
              <span className="font-mono text-2xl font-bold text-amber-600 tabular-nums">
                {formatTimeMMSS(elapsedSeconds)}
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons: START/SHUFFLE, RESTART, HOME */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onShuffle}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Shuffle className="h-4 w-4" />
            <span>Xáo trộn</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-amber-600 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
            <span>RESTART</span>
          </button>

          <button
            type="button"
            onClick={onHome}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Home className="h-4 w-4" />
            <span>HOME</span>
          </button>
        </div>
      </div>
    </section>
  );
}
