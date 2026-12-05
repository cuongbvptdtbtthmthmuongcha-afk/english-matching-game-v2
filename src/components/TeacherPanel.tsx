import { ChangeEvent, FormEvent, useState } from 'react';
import {
  BookOpen,
  Clock,
  Download,
  Maximize2,
  Minimize2,
  Plus,
  RotateCcw,
  Shuffle,
  Sliders,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatTimeMMSS } from '../data/lessons';
import {
  AppView,
  GameSettings,
  LessonActivity,
  StudentInfo,
  StudentResult,
  TeacherTab,
  VocabPair,
} from '../types/game';
import { exportResultsAsCsv } from '../utils/storage';

interface TeacherPanelProps {
  isOpen: boolean;
  activeTab: TeacherTab;
  onChangeTab: (tab: TeacherTab) => void;
  onClose: () => void;
  // Current round state
  appView: AppView;
  activeLesson: LessonActivity;
  student: StudentInfo;
  sessionId: string;
  matchedPairs: number;
  flips: number;
  score: number;
  elapsedSeconds: number;
  // Settings & Controls
  settings: GameSettings;
  isFullscreen: boolean;
  onToggleSound: () => void;
  onTogglePronounce: () => void;
  onToggleTimer: () => void;
  onToggleFullscreen: () => void;
  onRestartRound: () => void;
  onShuffleRound: () => void;
  // Results management
  results: StudentResult[];
  onClearResults: () => void;
  // Extensible lessons
  lessons: LessonActivity[];
  selectedActivityId: string;
  onSelectLesson: (activityId: string) => void;
  onAddLesson: (lesson: LessonActivity) => void;
  onDeleteLesson: (activityId: string) => void;
}

interface DraftPair {
  word: string;
  imageUrl: string;
}

export function TeacherPanel({
  isOpen,
  activeTab,
  onChangeTab,
  onClose,
  appView,
  activeLesson,
  student,
  sessionId,
  matchedPairs,
  flips,
  score,
  elapsedSeconds,
  settings,
  isFullscreen,
  onToggleSound,
  onTogglePronounce,
  onToggleTimer,
  onToggleFullscreen,
  onRestartRound,
  onShuffleRound,
  results,
  onClearResults,
  lessons,
  selectedActivityId,
  onSelectLesson,
  onAddLesson,
  onDeleteLesson,
}: TeacherPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  // New Lesson Builder State
  const [newTitle, setNewTitle] = useState('');
  const [newGrade, setNewGrade] = useState('Tiểu học (GDPT 2018)');
  const [draftPairs, setDraftPairs] = useState<DraftPair[]>([
    { word: '', imageUrl: '' },
    { word: '', imageUrl: '' },
    { word: '', imageUrl: '' },
    { word: '', imageUrl: '' },
  ]);
  const [lessonError, setLessonError] = useState('');
  const [lessonSuccess, setLessonSuccess] = useState('');

  if (!isOpen) return null;

  const filteredResults = results.filter((r) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      r.studentName.toLowerCase().includes(q) ||
      r.studentClass.toLowerCase().includes(q) ||
      r.lessonTitle.toLowerCase().includes(q) ||
      r.sessionId.toLowerCase().includes(q)
    );
  });

  const handleImageUpload = (idx: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Resize cleanly so localStorage stays compact
        const canvas = document.createElement('canvas');
        const maxSize = 360;
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setDraftPairs((prev) =>
            prev.map((item, i) => (i === idx ? { ...item, imageUrl: dataUrl } : item))
          );
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateLesson = (e: FormEvent) => {
    e.preventDefault();
    setLessonError('');
    setLessonSuccess('');

    const title = newTitle.trim();
    if (!title) {
      setLessonError('Vui lòng nhập tên bài học.');
      return;
    }

    const validPairs: VocabPair[] = draftPairs
      .filter((p) => p.word.trim().length > 0)
      .map((p, idx) => ({
        id: `custom-pair-${Date.now()}-${idx}`,
        word: p.word.trim(),
        imageUrl: p.imageUrl.trim(),
        fallbackKey: 'custom',
      }));

    if (validPairs.length < 2) {
      setLessonError('Cần nhập ít nhất 2 cặp từ vựng để tạo trò chơi.');
      return;
    }

    const activity: LessonActivity = {
      activityId: `lesson-${Date.now()}`,
      lessonTitle: title,
      gradeLevel: newGrade.trim() || 'Tiểu học',
      pairs: validPairs,
      createdAt: new Date().toISOString(),
      isBuiltIn: false,
    };

    onAddLesson(activity);
    setNewTitle('');
    setDraftPairs([
      { word: '', imageUrl: '' },
      { word: '', imageUrl: '' },
      { word: '', imageUrl: '' },
      { word: '', imageUrl: '' },
    ]);
    setLessonSuccess(`Đã thêm bài học "${activity.lessonTitle}" thành công.`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Khu vực dành cho giáo viên"
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <Sliders className="h-5 w-5 text-sky-600" />
            <h2 className="font-[var(--font-display)] text-xl font-bold text-slate-900">
              Khu vực Giáo viên &amp; Điều khiển lớp học
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng giáo viên"
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-6 py-2">
          {(
            [
              { id: 'GUIDE', label: 'Hướng dẫn cách chơi' },
              { id: 'CONTROLS', label: 'Điều khiển & Lượt hiện tại' },
              { id: 'RESULTS', label: `Kết quả học sinh (${results.length})` },
              { id: 'LESSONS', label: `Mở rộng bài học (${lessons.length})` },
            ] as { id: TeacherTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-sky-700 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* TAB 1: GUIDE */}
          {activeTab === 'GUIDE' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900">
                  Quy trình tổ chức hoạt động trên lớp
                </h3>
                <ol className="space-y-3 text-sm leading-relaxed text-slate-700">
                  <li>
                    <strong className="text-slate-900">Bước 1:</strong> Học sinh lên bảng hoặc thao
                    tác trên máy tính, nhập <em>Họ và tên</em> và <em>Lớp</em>, sau đó nhấn{' '}
                    <strong>START GAME</strong>.
                  </li>
                  <li>
                    <strong className="text-slate-900">Bước 2:</strong> Tất cả 8 thẻ (4 thẻ hình
                    ảnh + 4 thẻ từ vựng) được xáo trộn ngẫu nhiên và úp mặt xuống.
                  </li>
                  <li>
                    <strong className="text-slate-900">Bước 3:</strong> Học sinh nhấp chuột chọn
                    lần lượt 2 thẻ để lật mở.
                  </li>
                  <li>
                    <strong className="text-slate-900">Bước 4 (Ghép đúng):</strong> Hai thẻ giữ mở,
                    phát âm thanh chúc mừng + đọc từ tiếng Anh, hiện lời khen (<em>Excellent!</em>,{' '}
                    <em>Well done!</em>, <em>Great job!</em>) và cộng 100 điểm.
                  </li>
                  <li>
                    <strong className="text-slate-900">Bước 5 (Ghép sai):</strong> Hệ thống thông
                    báo nhẹ nhàng <em>Try again!</em> và tự động úp hai thẻ lại sau 1 giây.
                  </li>
                  <li>
                    <strong className="text-slate-900">Bước 6:</strong> Tìm đủ 4 cặp sẽ hiện màn
                    hình chúc mừng và tự động lưu kết quả lượt chơi.
                  </li>
                </ol>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="text-base font-bold text-slate-900 mb-3">
                  Nội dung từ vựng bài học hiện tại
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {activeLesson.pairs.map((pair) => (
                    <div
                      key={pair.id}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
                    >
                      {pair.imageUrl && (
                        <img
                          src={pair.imageUrl}
                          alt={pair.word}
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 object-contain shrink-0"
                        />
                      )}
                      <span className="font-[var(--font-display)] text-base font-bold text-slate-900">
                        {pair.word}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CONTROLS & CURRENT SESSION */}
          {activeTab === 'CONTROLS' && (
            <div className="space-y-6">
              {/* Current Round Snapshot */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h3 className="text-base font-bold text-slate-900">
                    Kết quả lượt chơi hiện tại
                  </h3>
                  <span className="font-mono text-xs text-slate-500">
                    {appView === 'ENTRY' ? 'Chưa bắt đầu lượt chơi' : `Mã phiên: ${sessionId}`}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                  <div>
                    <div className="text-xs text-slate-500">Học sinh</div>
                    <div className="font-semibold text-slate-900">
                      {student.studentName || '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Lớp</div>
                    <div className="font-semibold text-slate-900">
                      {student.studentClass || '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Cặp đúng</div>
                    <div className="font-mono font-bold text-emerald-600 tabular-nums">
                      {matchedPairs}/{activeLesson.pairs.length}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Số lượt lật</div>
                    <div className="font-mono font-bold text-slate-900 tabular-nums">{flips}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Điểm · Thời gian</div>
                    <div className="font-mono font-bold text-sky-600 tabular-nums">
                      {score} đ · {formatTimeMMSS(elapsedSeconds)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Teacher Quick Switches */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={onToggleSound}
                  className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                    settings.soundEnabled
                      ? 'border-sky-300 bg-sky-50 text-sky-900'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {settings.soundEnabled ? (
                      <Volume2 className="h-5 w-5 text-sky-600" />
                    ) : (
                      <VolumeX className="h-5 w-5 text-slate-400" />
                    )}
                    <div>
                      <div className="font-semibold">Âm thanh hiệu ứng</div>
                      <div className="text-xs opacity-80">
                        {settings.soundEnabled ? 'Đang bật' : 'Đang tắt'}
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onTogglePronounce}
                  className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                    settings.pronounceWord
                      ? 'border-sky-300 bg-sky-50 text-sky-900'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-5 w-5 text-sky-600" />
                    <div>
                      <div className="font-semibold">Đọc từ khi ghép đúng</div>
                      <div className="text-xs opacity-80">
                        {settings.pronounceWord ? 'Đang bật' : 'Đang tắt'}
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onToggleTimer}
                  className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                    settings.showTimer
                      ? 'border-sky-300 bg-sky-50 text-sky-900'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-sky-600" />
                    <div>
                      <div className="font-semibold">Hiển thị đồng hồ</div>
                      <div className="text-xs opacity-80">
                        {settings.showTimer ? 'Đang bật' : 'Đang tắt'}
                      </div>
                    </div>
                  </div>
                </button>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={appView === 'ENTRY'}
                  onClick={() => {
                    onShuffleRound();
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Shuffle className="h-4 w-4" />
                  <span>Xáo trộn thẻ</span>
                </button>

                <button
                  type="button"
                  disabled={appView === 'ENTRY'}
                  onClick={() => {
                    onRestartRound();
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Chơi lại trò chơi</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="h-4 w-4" />
                      <span>Thoát toàn màn hình</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-4 w-4" />
                      <span>Chế độ toàn màn hình</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: STUDENT RESULTS */}
          {activeTab === 'RESULTS' && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm theo tên học sinh, lớp hoặc mã phiên..."
                  className="w-full sm:max-w-xs rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={results.length === 0}
                    onClick={() => exportResultsAsCsv(results)}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Download className="h-4 w-4" />
                    <span>Xuất kết quả CSV</span>
                  </button>

                  {results.length > 0 && !confirmClear && (
                    <button
                      type="button"
                      onClick={() => setConfirmClear(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Xóa lịch sử</span>
                    </button>
                  )}

                  {confirmClear && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClearResults();
                          setConfirmClear(false);
                        }}
                        className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
                      >
                        Xác nhận xóa hết
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        Hủy
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {filteredResults.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500">
                  Chưa có kết quả lượt chơi nào được lưu. Kết quả sẽ tự động ghi lại khi học sinh
                  hoàn thành đủ 4 cặp thẻ.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">Học sinh</th>
                        <th className="px-4 py-3">Lớp</th>
                        <th className="px-4 py-3">Cặp đúng</th>
                        <th className="px-4 py-3">Lượt lật</th>
                        <th className="px-4 py-3">Điểm</th>
                        <th className="px-4 py-3">Thời gian</th>
                        <th className="px-4 py-3">Ngày giờ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredResults.map((res) => (
                        <tr key={res.sessionId} className="hover:bg-slate-50/80">
                          <td className="px-4 py-3 font-semibold text-slate-900">
                            {res.studentName}
                          </td>
                          <td className="px-4 py-3 text-slate-700">{res.studentClass}</td>
                          <td className="px-4 py-3 font-mono font-semibold text-emerald-600 tabular-nums">
                            {res.matchedPairs}/{res.totalPairs}
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-800 tabular-nums">
                            {res.flips}
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-sky-600 tabular-nums">
                            {res.score}
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-800 tabular-nums">
                            {formatTimeMMSS(res.elapsedSeconds)}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-500 tabular-nums">
                            {new Date(res.completedAt).toLocaleString('vi-VN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: EXTENSIBLE LESSONS */}
          {activeTab === 'LESSONS' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-5">
                <h3 className="text-base font-bold text-slate-900">Danh sách hoạt động</h3>
                <div className="space-y-2.5">
                  {lessons.map((lesson) => {
                    const isSelected = lesson.activityId === selectedActivityId;
                    return (
                      <div
                        key={lesson.activityId}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-4 ${
                          isSelected
                            ? 'border-sky-400 bg-sky-50'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-900">
                            {lesson.lessonTitle}
                          </div>
                          <div className="text-xs text-slate-500">
                            {lesson.gradeLevel} · {lesson.pairs.length} cặp thẻ
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectLesson(lesson.activityId);
                              onClose();
                            }}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                              isSelected
                                ? 'bg-sky-600 text-white'
                                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {isSelected ? 'Đang chọn' : 'Sử dụng'}
                          </button>
                          {!lesson.isBuiltIn && (
                            <button
                              type="button"
                              onClick={() => onDeleteLesson(lesson.activityId)}
                              aria-label={`Xóa bài ${lesson.lessonTitle}`}
                              className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:col-span-7">
                <h3 className="text-base font-bold text-slate-900 mb-3">
                  Thêm bài học Matching Game mới
                </h3>
                <form onSubmit={handleCreateLesson} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tên bài học
                      </label>
                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="Ví dụ: Unit 2 – My Classroom"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Khối lớp / Chương trình
                      </label>
                      <input
                        type="text"
                        value={newGrade}
                        onChange={(e) => setNewGrade(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="text-xs font-semibold text-slate-700">
                      Các cặp từ vựng &amp; hình ảnh (tải ảnh từ máy tính)
                    </div>
                    {draftPairs.map((pair, idx) => (
                      <div key={idx} className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={pair.word}
                          onChange={(e) =>
                            setDraftPairs((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, word: e.target.value } : p))
                            )
                          }
                          placeholder={`Từ tiếng Anh ${idx + 1}`}
                          className="flex-1 min-w-[160px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                        />
                        <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                          <span>{pair.imageUrl ? 'Đã chọn ảnh' : 'Chọn ảnh'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(idx, e)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    ))}
                  </div>

                  {lessonError && <p className="text-xs font-semibold text-rose-600">{lessonError}</p>}
                  {lessonSuccess && (
                    <p className="text-xs font-semibold text-emerald-700">{lessonSuccess}</p>
                  )}

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-sky-700 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Lưu hoạt động mới</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
