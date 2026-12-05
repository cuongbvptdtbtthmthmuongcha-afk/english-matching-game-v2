import { FormEvent, useState } from 'react';
import { BookOpen, Play, Sparkles, User, Users } from 'lucide-react';
import { LessonActivity, StudentInfo } from '../types/game';
import { VocabFallbackSvg } from './VocabFallbackSvg';

interface StudentEntryFormProps {
  lessons: LessonActivity[];
  selectedActivityId: string;
  initialStudent: StudentInfo;
  onSelectLesson: (activityId: string) => void;
  onStartGame: (student: StudentInfo) => void;
  onOpenGuide: () => void;
}

export function StudentEntryForm({
  lessons,
  selectedActivityId,
  initialStudent,
  onSelectLesson,
  onStartGame,
  onOpenGuide,
}: StudentEntryFormProps) {
  const [studentName, setStudentName] = useState(initialStudent.studentName);
  const [studentClass, setStudentClass] = useState(initialStudent.studentClass);
  const [touched, setTouched] = useState(false);

  const trimmedName = studentName.trim();
  const trimmedClass = studentClass.trim();
  const isValid = trimmedName.length > 0 && trimmedClass.length > 0;

  const activeLesson =
    lessons.find((l) => l.activityId === selectedActivityId) || lessons[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    onStartGame({
      studentName: trimmedName,
      studentClass: trimmedClass,
    });
  };

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-6 sm:px-6 sm:py-10">
      <div className="grid w-full grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left Column: Lesson Welcome & Visual Deck Preview */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm lg:col-span-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-700">
              <BookOpen className="h-4 w-4" />
              <span>{activeLesson.gradeLevel}</span>
              <span aria-hidden="true">·</span>
              <span>{activeLesson.pairs.length} cặp thẻ từ vựng</span>
            </div>

            <h1
              className="mt-3 font-[var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight"
              style={{ textWrap: 'balance' }}
            >
              LET&apos;S PLAY! MATCHING GAME
            </h1>

            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Lật mở các thẻ bài để ghép đúng <strong className="text-slate-900">hình ảnh đồ vật học tập</strong> với{' '}
              <strong className="text-slate-900">từ vựng tiếng Anh</strong> tương ứng.
            </p>
          </div>

          {/* Visual Card Preview (Shows concept without spoiling game board positions) */}
          <div className="my-6 grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
              {activeLesson.pairs[0]?.imageUrl ? (
                <img
                  src={activeLesson.pairs[0].imageUrl}
                  alt={activeLesson.pairs[0]?.word || 'Vocabulary preview'}
                  referrerPolicy="no-referrer"
                  className="h-24 w-24 object-contain"
                />
              ) : (
                <VocabFallbackSvg
                  fallbackKey={activeLesson.pairs[0]?.fallbackKey || 'custom'}
                  label={activeLesson.pairs[0]?.word || 'Vocabulary preview'}
                />
              )}
              <span className="mt-2 text-xs font-medium text-slate-500">Thẻ hình ảnh</span>
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
              <span className="font-[var(--font-display)] text-2xl font-bold text-slate-900 text-center">
                {activeLesson.pairs[0]?.word}
              </span>
              <span className="mt-3 text-xs font-medium text-slate-500">Thẻ từ tiếng Anh</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 text-sm text-slate-600">
            <span>{activeLesson.lessonTitle}</span>
            <button
              type="button"
              onClick={onOpenGuide}
              className="font-semibold text-sky-600 hover:text-sky-700 hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              Xem hướng dẫn
            </button>
          </div>
        </div>

        {/* Right Column: Student Info Entry Gate */}
        <div className="flex flex-col justify-center rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm lg:col-span-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-[var(--font-display)] text-2xl font-bold text-slate-900">
                Thông tin học sinh
              </h2>
              <p className="text-sm text-slate-500">
                Nhập đủ họ tên và lớp để bắt đầu lượt chơi
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5" noValidate>
            {lessons.length > 1 && (
              <div>
                <label
                  htmlFor="lesson-select"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Chọn bài học
                </label>
                <select
                  id="lesson-select"
                  value={selectedActivityId}
                  onChange={(e) => onSelectLesson(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                >
                  {lessons.map((lesson) => (
                    <option key={lesson.activityId} value={lesson.activityId}>
                      {lesson.lessonTitle} ({lesson.pairs.length} cặp)
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="student-name"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Họ và tên học sinh <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  id="student-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Minh An"
                  autoComplete="name"
                  className={`w-full rounded-xl border bg-white py-3.5 pl-11 pr-4 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    touched && trimmedName.length === 0
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-300 focus:border-sky-500 focus:ring-sky-200'
                  }`}
                />
              </div>
              {touched && trimmedName.length === 0 && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">
                  Vui lòng nhập họ và tên học sinh trước khi bắt đầu.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="student-class"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Lớp <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Users className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  id="student-class"
                  type="text"
                  value={studentClass}
                  onChange={(e) => setStudentClass(e.target.value)}
                  placeholder="Ví dụ: 1A, 2B hoặc 3A1"
                  className={`w-full rounded-xl border bg-white py-3.5 pl-11 pr-4 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    touched && trimmedClass.length === 0
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-300 focus:border-sky-500 focus:ring-sky-200'
                  }`}
                />
              </div>
              {touched && trimmedClass.length === 0 && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">
                  Vui lòng nhập tên lớp của học sinh.
                </p>
              )}
            </div>

            <button
              type="submit"
              className={`mt-2 inline-flex w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-4 font-[var(--font-display)] text-xl font-bold tracking-wide text-white shadow-md transition-all cursor-pointer ${
                isValid
                  ? 'bg-sky-600 hover:bg-sky-700 hover:shadow-lg active:scale-[0.99]'
                  : 'bg-slate-400 hover:bg-slate-500'
              }`}
            >
              <Play className="h-6 w-6 fill-current" />
              <span>START GAME</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
