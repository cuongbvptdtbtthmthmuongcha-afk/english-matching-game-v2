import { Home, RotateCcw, Trophy } from 'lucide-react';
import { formatTimeMMSS } from '../data/lessons';
import { StudentInfo } from '../types/game';
import { ConfettiBurst } from './ConfettiBurst';

interface VictoryScreenProps {
  student: StudentInfo;
  sessionId: string;
  lessonTitle: string;
  matchedPairs: number;
  totalPairs: number;
  flips: number;
  score: number;
  elapsedSeconds: number;
  onPlayAgain: () => void;
  onHome: () => void;
}

export function VictoryScreen({
  student,
  sessionId,
  lessonTitle,
  matchedPairs,
  totalPairs,
  flips,
  score,
  elapsedSeconds,
  onPlayAgain,
  onHome,
}: VictoryScreenProps) {
  return (
    <section className="relative mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-4 py-8 sm:px-6">
      <ConfettiBurst />

      <div className="relative z-10 w-full rounded-3xl border border-emerald-200 bg-white p-7 sm:p-10 text-center shadow-lg">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-amber-100 text-amber-500 shadow-inner">
          <Trophy className="h-11 w-11" strokeWidth={2.2} />
        </div>

        <h1 className="mt-5 font-[var(--font-display)] text-3xl sm:text-5xl font-bold tracking-tight text-emerald-600">
          CONGRATULATIONS!
        </h1>

        <p className="mt-2 text-lg font-semibold text-slate-900">
          {student.studentName} · Lớp {student.studentClass}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          {lessonTitle} · Mã phiên <span className="font-mono">{sessionId}</span>
        </p>

        {/* Summary Metrics Grid */}
        <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex flex-col items-center">
            <span className="text-xs font-medium text-slate-500">Cặp ghép đúng</span>
            <span className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-emerald-600 tabular-nums">
              {matchedPairs}/{totalPairs}
            </span>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-xs font-medium text-slate-500">Số lượt lật</span>
            <span className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {flips}
            </span>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-xs font-medium text-slate-500">Thời gian</span>
            <span className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-amber-600 tabular-nums">
              {formatTimeMMSS(elapsedSeconds)}
            </span>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-xs font-medium text-slate-500">Điểm số</span>
            <span className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-sky-600 tabular-nums">
              {score}
            </span>
          </div>
        </div>

        <p className="mt-4 text-sm text-slate-500">
          Kết quả lượt chơi đã được lưu tự động trên trình duyệt.
        </p>

        {/* Actions */}
        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-sky-600 px-8 py-4 font-[var(--font-display)] text-lg font-bold tracking-wide text-white shadow-md hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-5 w-5" />
            <span>PLAY AGAIN</span>
          </button>

          <button
            type="button"
            onClick={onHome}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-7 py-4 text-base font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Home className="h-5 w-5" />
            <span>Đổi học sinh / HOME</span>
          </button>
        </div>
      </div>
    </section>
  );
}
