export type FallbackIconKey = 'pencil' | 'pencil-case' | 'notebook' | 'eraser' | 'custom';

export interface VocabPair {
  id: string;
  word: string;
  imageUrl: string;
  fallbackKey: FallbackIconKey;
}

export interface LessonActivity {
  activityId: string;
  lessonTitle: string;
  gradeLevel: string;
  pairs: VocabPair[];
  createdAt: string;
  isBuiltIn?: boolean;
}

export interface CardItem {
  cardId: string;
  pairId: string;
  type: 'image' | 'word';
  word: string;
  imageUrl?: string;
  fallbackKey: FallbackIconKey;
  isFlipped: boolean;
  isMatched: boolean;
}

export interface StudentInfo {
  studentName: string;
  studentClass: string;
}

export interface StudentResult {
  sessionId: string;
  activityId: string;
  lessonTitle: string;
  studentName: string;
  studentClass: string;
  matchedPairs: number;
  totalPairs: number;
  flips: number;
  score: number;
  elapsedSeconds: number;
  completedAt: string;
}

export interface GameSettings {
  soundEnabled: boolean;
  showTimer: boolean;
  pronounceWord: boolean;
}

export type AppView = 'ENTRY' | 'PLAYING' | 'VICTORY';
export type TeacherTab = 'GUIDE' | 'CONTROLS' | 'RESULTS' | 'LESSONS';
