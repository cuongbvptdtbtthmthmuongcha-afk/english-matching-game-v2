import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { FeedbackBanner, GameBoard } from './components/GameBoard';
import { StudentEntryForm } from './components/StudentEntryForm';
import { TeacherPanel } from './components/TeacherPanel';
import { VictoryScreen } from './components/VictoryScreen';
import {
  buildShuffledDeck,
  createSessionId,
  DEFAULT_LESSON_ACTIVITY,
  PRAISE_MESSAGES,
} from './data/lessons';
import {
  AppView,
  CardItem,
  GameSettings,
  LessonActivity,
  StudentInfo,
  StudentResult,
  TeacherTab,
} from './types/game';
import {
  playFlipSound,
  playMatchSound,
  playMismatchSound,
  playVictorySound,
  speakEnglishWord,
} from './utils/sound';
import {
  clearAllResults,
  deleteCustomLesson,
  loadCustomLessons,
  loadResults,
  loadSettings,
  saveCustomLesson,
  saveResult,
  saveSettings,
} from './utils/storage';

export default function App() {
  // Lessons & Persistence
  const [customLessons, setCustomLessons] = useState<LessonActivity[]>(() => loadCustomLessons());
  const lessons = useMemo(
    () => [DEFAULT_LESSON_ACTIVITY, ...customLessons],
    [customLessons]
  );
  const [selectedActivityId, setSelectedActivityId] = useState<string>(
    DEFAULT_LESSON_ACTIVITY.activityId
  );

  const activeLesson = useMemo(
    () => lessons.find((l) => l.activityId === selectedActivityId) || DEFAULT_LESSON_ACTIVITY,
    [lessons, selectedActivityId]
  );

  const [results, setResults] = useState<StudentResult[]>(() => loadResults());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());

  // View & Teacher Panel
  const [appView, setAppView] = useState<AppView>('ENTRY');
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [teacherTab, setTeacherTab] = useState<TeacherTab>('GUIDE');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Active Student & Session
  const [student, setStudent] = useState<StudentInfo>({
    studentName: '',
    studentClass: '',
  });
  const [sessionId, setSessionId] = useState<string>(() => createSessionId());

  // Gameplay State
  const [cards, setCards] = useState<CardItem[]>(() => buildShuffledDeck(DEFAULT_LESSON_ACTIVITY));
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [mismatchIds, setMismatchIds] = useState<string[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [score, setScore] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [flips, setFlips] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);

  const praiseIndexRef = useRef(0);
  const flipTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const victoryTimerRef = useRef<number | null>(null);
  const resultSavedRef = useRef(false);

  const clearPendingTimers = useCallback(() => {
    if (flipTimerRef.current !== null) {
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    if (victoryTimerRef.current !== null) {
      window.clearTimeout(victoryTimerRef.current);
      victoryTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingTimers();
  }, [clearPendingTimers]);

  // Fullscreen listener
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Elapsed timer during active gameplay (paused while Teacher modal is open)
  useEffect(() => {
    if (appView !== 'PLAYING' || teacherOpen) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [appView, teacherOpen]);

  const startFreshRound = useCallback(
    (lessonToUse: LessonActivity, nextStudent?: StudentInfo) => {
      clearPendingTimers();
      if (nextStudent) {
        setStudent(nextStudent);
      }
      setSessionId(createSessionId());
      setCards(buildShuffledDeck(lessonToUse));
      setFlippedIds([]);
      setMismatchIds([]);
      setIsLocked(false);
      setScore(0);
      setMatchedPairs(0);
      setFlips(0);
      setElapsedSeconds(0);
      setFeedback(null);
      resultSavedRef.current = false;
      setAppView('PLAYING');
    },
    [clearPendingTimers]
  );

  const handleStartGame = (enteredStudent: StudentInfo) => {
    startFreshRound(activeLesson, enteredStudent);
  };

  const handleRestartRound = () => {
    startFreshRound(activeLesson);
  };

  const handleShuffleRound = () => {
    startFreshRound(activeLesson);
  };

  const handleReturnHome = () => {
    clearPendingTimers();
    setIsLocked(false);
    setFlippedIds([]);
    setMismatchIds([]);
    setFeedback(null);
    setAppView('ENTRY');
  };

  const handleSelectCard = (clickedCard: CardItem) => {
    if (appView !== 'PLAYING' || isLocked) return;
    if (clickedCard.isFlipped || clickedCard.isMatched) return;
    if (flippedIds.includes(clickedCard.cardId)) return;

    playFlipSound(settings.soundEnabled);

    const updatedCards = cards.map((c) =>
      c.cardId === clickedCard.cardId ? { ...c, isFlipped: true } : c
    );
    const nextFlippedIds = [...flippedIds, clickedCard.cardId];

    setCards(updatedCards);
    setFlippedIds(nextFlippedIds);

    if (nextFlippedIds.length < 2) {
      return;
    }

    // Two cards selected -> lock board and evaluate pair
    setIsLocked(true);
    const nextFlips = flips + 1;
    setFlips(nextFlips);

    const firstCard = updatedCards.find((c) => c.cardId === nextFlippedIds[0]);
    const secondCard = updatedCards.find((c) => c.cardId === nextFlippedIds[1]);

    if (!firstCard || !secondCard) {
      setIsLocked(false);
      setFlippedIds([]);
      return;
    }

    const isMatch =
      firstCard.pairId === secondCard.pairId && firstCard.cardId !== secondCard.cardId;

    if (isMatch) {
      const matchedCards = updatedCards.map((c) =>
        c.cardId === firstCard.cardId || c.cardId === secondCard.cardId
          ? { ...c, isMatched: true, isFlipped: true }
          : c
      );
      const nextMatchedPairs = matchedPairs + 1;
      const nextScore = score + 100;
      const praise = PRAISE_MESSAGES[praiseIndexRef.current % PRAISE_MESSAGES.length];
      praiseIndexRef.current += 1;

      setCards(matchedCards);
      setMatchedPairs(nextMatchedPairs);
      setScore(nextScore);
      setFlippedIds([]);
      setMismatchIds([]);
      setIsLocked(false);
      setFeedback({ type: 'match', message: praise });

      playMatchSound(settings.soundEnabled);
      if (settings.soundEnabled && settings.pronounceWord) {
        window.setTimeout(() => {
          speakEnglishWord(secondCard.word, true);
        }, 280);
      }

      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      feedbackTimerRef.current = window.setTimeout(() => {
        setFeedback(null);
      }, 1700);

      // Check completion
      if (nextMatchedPairs === activeLesson.pairs.length) {
        setIsLocked(true);
        if (!resultSavedRef.current) {
          resultSavedRef.current = true;
          const record: StudentResult = {
            sessionId,
            activityId: activeLesson.activityId,
            lessonTitle: activeLesson.lessonTitle,
            studentName: student.studentName,
            studentClass: student.studentClass,
            matchedPairs: nextMatchedPairs,
            totalPairs: activeLesson.pairs.length,
            flips: nextFlips,
            score: nextScore,
            elapsedSeconds,
            completedAt: new Date().toISOString(),
          };
          setResults(saveResult(record));
        }

        victoryTimerRef.current = window.setTimeout(() => {
          setAppView('VICTORY');
          playVictorySound(settings.soundEnabled);
        }, 550);
      }
    } else {
      // Mismatch -> show "Try again!" and flip back after 1 second
      playMismatchSound(settings.soundEnabled);
      setMismatchIds([firstCard.cardId, secondCard.cardId]);
      setFeedback({ type: 'mismatch', message: 'Try again!' });

      flipTimerRef.current = window.setTimeout(() => {
        setCards((prev) =>
          prev.map((c) =>
            c.cardId === firstCard.cardId || c.cardId === secondCard.cardId
              ? { ...c, isFlipped: false }
              : c
          )
        );
        setFlippedIds([]);
        setMismatchIds([]);
        setIsLocked(false);
        flipTimerRef.current = null;
      }, 1000);

      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      feedbackTimerRef.current = window.setTimeout(() => {
        setFeedback(null);
      }, 1400);
    }
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => undefined);
    } else {
      document.exitFullscreen?.().catch(() => undefined);
    }
  };

  const updateSettings = (patch: Partial<GameSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  };

  const handleSelectLesson = (activityId: string) => {
    setSelectedActivityId(activityId);
    const chosen = lessons.find((l) => l.activityId === activityId);
    if (chosen && appView === 'PLAYING') {
      startFreshRound(chosen);
    }
  };

  const handleAddLesson = (lesson: LessonActivity) => {
    const next = saveCustomLesson(lesson);
    setCustomLessons(next);
    setSelectedActivityId(lesson.activityId);
  };

  const handleDeleteLesson = (activityId: string) => {
    const next = deleteCustomLesson(activityId);
    setCustomLessons(next);
    if (selectedActivityId === activityId) {
      setSelectedActivityId(DEFAULT_LESSON_ACTIVITY.activityId);
    }
  };

  const openTeacherAt = (tab: TeacherTab) => {
    setTeacherTab(tab);
    setTeacherOpen(true);
  };

  return (
    <div className="classroom-canvas flex min-h-screen flex-col text-slate-900">
      {/* Top Bar (3-zone contract: Wordmark — 4 single-line links — 1 primary action) */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={handleReturnHome}
            className="font-[var(--font-display)] text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer hover:text-sky-700 transition-colors"
          >
            LET&apos;S PLAY! MATCHING GAME
          </button>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600"
          >
            <button
              type="button"
              onClick={() => setTeacherOpen(false)}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !teacherOpen ? 'text-sky-700 underline decoration-2 underline-offset-8' : ''
              }`}
            >
              Trò chơi
            </button>
            <button
              type="button"
              onClick={() => openTeacherAt('GUIDE')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Hướng dẫn
            </button>
            <button
              type="button"
              onClick={() => openTeacherAt('RESULTS')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Kết quả
            </button>
            <button
              type="button"
              onClick={() => openTeacherAt('CONTROLS')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Giáo viên
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openTeacherAt('CONTROLS')}
              className="md:hidden rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Giáo viên
            </button>
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-4 w-4" />
                  <span>Thu nhỏ</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-4 w-4" />
                  <span>Toàn màn hình</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Stage */}
      <main className="flex flex-1 flex-col">
        {appView === 'ENTRY' && (
          <StudentEntryForm
            lessons={lessons}
            selectedActivityId={selectedActivityId}
            initialStudent={student}
            onSelectLesson={handleSelectLesson}
            onStartGame={handleStartGame}
            onOpenGuide={() => openTeacherAt('GUIDE')}
          />
        )}

        {appView === 'PLAYING' && (
          <GameBoard
            lessonTitle={activeLesson.lessonTitle}
            sessionId={sessionId}
            student={student}
            cards={cards}
            mismatchIds={mismatchIds}
            isLocked={isLocked}
            score={score}
            matchedPairs={matchedPairs}
            totalPairs={activeLesson.pairs.length}
            flips={flips}
            elapsedSeconds={elapsedSeconds}
            showTimer={settings.showTimer}
            feedback={feedback}
            onSelectCard={handleSelectCard}
            onSpeakWord={(word) => speakEnglishWord(word, settings.soundEnabled)}
            onRestart={handleRestartRound}
            onShuffle={handleShuffleRound}
            onHome={handleReturnHome}
          />
        )}

        {appView === 'VICTORY' && (
          <VictoryScreen
            student={student}
            sessionId={sessionId}
            lessonTitle={activeLesson.lessonTitle}
            matchedPairs={matchedPairs}
            totalPairs={activeLesson.pairs.length}
            flips={flips}
            score={score}
            elapsedSeconds={elapsedSeconds}
            onPlayAgain={() => startFreshRound(activeLesson)}
            onHome={handleReturnHome}
          />
        )}
      </main>

      {/* Teacher Modal / Classroom Control Panel */}
      <TeacherPanel
        isOpen={teacherOpen}
        activeTab={teacherTab}
        onChangeTab={setTeacherTab}
        onClose={() => setTeacherOpen(false)}
        appView={appView}
        activeLesson={activeLesson}
        student={student}
        sessionId={sessionId}
        matchedPairs={matchedPairs}
        flips={flips}
        score={score}
        elapsedSeconds={elapsedSeconds}
        settings={settings}
        isFullscreen={isFullscreen}
        onToggleSound={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
        onTogglePronounce={() => updateSettings({ pronounceWord: !settings.pronounceWord })}
        onToggleTimer={() => updateSettings({ showTimer: !settings.showTimer })}
        onToggleFullscreen={handleToggleFullscreen}
        onRestartRound={handleRestartRound}
        onShuffleRound={handleShuffleRound}
        results={results}
        onClearResults={() => setResults(clearAllResults())}
        lessons={lessons}
        selectedActivityId={selectedActivityId}
        onSelectLesson={handleSelectLesson}
        onAddLesson={handleAddLesson}
        onDeleteLesson={handleDeleteLesson}
      />
    </div>
  );
}
