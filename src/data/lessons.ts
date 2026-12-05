import { CardItem, LessonActivity } from '../types/game';
import vocabEraserImg from '../assets/images/vocab_eraser_1796314391084.jpg';
import vocabNotebookImg from '../assets/images/vocab_notebook_1796314391054.jpg';
import vocabPencilImg from '../assets/images/vocab_pencil_1796314390369.jpg';
import vocabPencilCaseImg from '../assets/images/vocab_pencil_case_1796314390659.jpg';

export const DEFAULT_LESSON_ACTIVITY: LessonActivity = {
  activityId: 'gdpt2018-school-things-01',
  lessonTitle: 'School Things – Vocabulary Matching',
  gradeLevel: 'Tiểu học (GDPT 2018)',
  isBuiltIn: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  pairs: [
    {
      id: 'pair-pencil',
      word: 'A pencil',
      imageUrl: vocabPencilImg,
      fallbackKey: 'pencil',
    },
    {
      id: 'pair-pencil-case',
      word: 'A pencil case',
      imageUrl: vocabPencilCaseImg,
      fallbackKey: 'pencil-case',
    },
    {
      id: 'pair-notebook',
      word: 'A notebook',
      imageUrl: vocabNotebookImg,
      fallbackKey: 'notebook',
    },
    {
      id: 'pair-eraser',
      word: 'An eraser',
      imageUrl: vocabEraserImg,
      fallbackKey: 'eraser',
    },
  ],
};

export const PRAISE_MESSAGES = ['Excellent!', 'Well done!', 'Great job!'] as const;

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildShuffledDeck(activity: LessonActivity): CardItem[] {
  const rawCards: CardItem[] = [];

  activity.pairs.forEach((pair) => {
    rawCards.push({
      cardId: `${pair.id}-img`,
      pairId: pair.id,
      type: 'image',
      word: pair.word,
      imageUrl: pair.imageUrl,
      fallbackKey: pair.fallbackKey,
      isFlipped: false,
      isMatched: false,
    });

    rawCards.push({
      cardId: `${pair.id}-word`,
      pairId: pair.id,
      type: 'word',
      word: pair.word,
      fallbackKey: pair.fallbackKey,
      isFlipped: false,
      isMatched: false,
    });
  });

  return shuffleArray(rawCards);
}

export function createSessionId(): string {
  const now = new Date();
  const timePart = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `MG-${timePart}-${randomPart}`;
}

export function formatTimeMMSS(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
