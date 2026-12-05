import { GameSettings, LessonActivity, StudentResult } from '../types/game';

const RESULTS_KEY = 'letsplay_matching_results_v1';
const CUSTOM_LESSONS_KEY = 'letsplay_matching_custom_lessons_v1';
const SETTINGS_KEY = 'letsplay_matching_settings_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  showTimer: true,
  pronounceWord: true,
};

export function loadResults(): StudentResult[] {
  try {
    const raw = localStorage.getItem(RESULTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveResult(result: StudentResult): StudentResult[] {
  const existing = loadResults();
  const next = [result, ...existing];
  try {
    localStorage.setItem(RESULTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next;
}

export function clearAllResults(): StudentResult[] {
  try {
    localStorage.removeItem(RESULTS_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
}

export function loadCustomLessons(): LessonActivity[] {
  try {
    const raw = localStorage.getItem(CUSTOM_LESSONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomLesson(lesson: LessonActivity): LessonActivity[] {
  const existing = loadCustomLessons();
  const next = [...existing, lesson];
  try {
    localStorage.setItem(CUSTOM_LESSONS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function deleteCustomLesson(activityId: string): LessonActivity[] {
  const existing = loadCustomLessons();
  const next = existing.filter((item) => item.activityId !== activityId);
  try {
    localStorage.setItem(CUSTOM_LESSONS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      showTimer: typeof parsed.showTimer === 'boolean' ? parsed.showTimer : true,
      pronounceWord: typeof parsed.pronounceWord === 'boolean' ? parsed.pronounceWord : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function exportResultsAsCsv(results: StudentResult[]): void {
  const headers = [
    'Mã phiên',
    'Họ và tên',
    'Lớp',
    'Bài học',
    'Số cặp đúng',
    'Tổng số cặp',
    'Số lượt lật',
    'Điểm số',
    'Thời gian (giây)',
    'Ngày giờ chơi',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = results.map((r) => [
    r.sessionId,
    r.studentName,
    r.studentClass,
    r.lessonTitle,
    r.matchedPairs,
    r.totalPairs,
    r.flips,
    r.score,
    r.elapsedSeconds,
    new Date(r.completedAt).toLocaleString('vi-VN'),
  ]);

  const bom = '\uFEFF';
  const csvContent =
    bom + [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ket-qua-matching-game-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
