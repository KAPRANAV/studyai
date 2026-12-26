import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ChevronLeft, ChevronRight, Shuffle, RotateCcw, Loader2, Layers } from 'lucide-react';
import { useAI } from '@/hooks/useAI';

export default function FlashcardsTab({ documentId, cards, onCardsUpdate }) {
  const { generateFlashcards, loading } = useAI();
  const actualCards = cards || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleGenerate = async () => {
    try {
      const result = await generateFlashcards(documentId);
      setCurrentIndex(0);
      setIsFlipped(false);
      onCardsUpdate(result);
    } catch {
      // Toast handled in hook
    }
  };

  const changeCard = useCallback((nextIdx) => {
    setIsFlipped(false);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCurrentIndex(nextIdx), 120);
  }, []);

  const nextCard = useCallback(() => {
    if (currentIndex < actualCards.length - 1) changeCard(currentIndex + 1);
  }, [currentIndex, actualCards.length, changeCard]);

  const prevCard = useCallback(() => {
    if (currentIndex > 0) changeCard(currentIndex - 1);
  }, [currentIndex, changeCard]);

  const shuffleCards = () => {
    const shuffled = [...actualCards];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setCurrentIndex(0);
    setIsFlipped(false);
    onCardsUpdate(shuffled);
  };

  useEffect(() => {
    if (actualCards.length === 0) return;
    const handleKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') nextCard();
      else if (e.key === 'ArrowLeft') prevCard();
      else if (e.key === ' ') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [actualCards.length, nextCard, prevCard]);

  if (loading) {
    return (
      <div className="max-w-[640px] mx-auto px-5 py-10 space-y-5">
        <div className="flex items-center gap-2.5 text-sm text-accent font-medium">
          <Loader2 className="w-4 h-4 animate-spin" />
          Creating flashcards...
        </div>
        <div className="skeleton h-[280px] w-full rounded-2xl" />
      </div>
    );
  }

  if (actualCards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[420px] px-6 py-12 text-center">
        <div className="w-12 h-12 rounded-xl bg-accent-soft border border-accent-border/60 flex items-center justify-center mb-5">
          <Layers className="w-5 h-5 text-accent" />
        </div>
        <h2 className="font-display text-2xl font-medium text-ink mb-2">Flashcards</h2>
        <p className="text-sm text-ink-secondary max-w-sm mb-7">
          Drill key concepts and definitions with flippable study cards generated from your PDF.
        </p>
        <button type="button" onClick={handleGenerate} className="btn-accent">
          <Sparkles className="w-4 h-4" />
          Generate flashcards
        </button>
      </div>
    );
  }

  const card = actualCards[Math.min(currentIndex, actualCards.length - 1)];
  const progressPct = ((currentIndex + 1) / actualCards.length) * 100;

  return (
    <div className="max-w-[640px] mx-auto px-5 sm:px-6 py-10 flex flex-col min-h-[520px]">
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-xs text-ink-muted">
          {currentIndex + 1} / {actualCards.length}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={shuffleCards}
            aria-label="Shuffle flashcards"
            title="Shuffle"
            className="p-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface transition-colors cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleGenerate}
            aria-label="Regenerate flashcards"
            title="Regenerate"
            className="p-2 rounded-lg text-ink-secondary hover:text-accent hover:bg-surface transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="h-1 bg-surface rounded-full overflow-hidden mb-10">
        <motion.div
          className="h-full bg-accent rounded-full"
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        />
      </div>

      <div className="flex-1 flex items-center justify-center">
        <button
          type="button"
          onClick={() => setIsFlipped((prev) => !prev)}
          aria-label={isFlipped ? 'Show question' : 'Show answer'}
          className="w-full max-w-[540px] h-[280px] cursor-pointer bg-transparent border-none p-0 text-center"
          style={{ perspective: 1200 }}
        >
          <motion.div
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full h-full"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div
              className="surface-card absolute inset-0 flex flex-col items-center justify-center p-8 sm:p-10"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted mb-4">
                Prompt
              </span>
              <p className="font-display text-2xl sm:text-[26px] font-medium text-ink leading-snug">
                {card.front}
              </p>
            </div>

            <div
              className="absolute inset-0 flex flex-col items-center justify-center p-8 sm:p-10 rounded-[14px] bg-surface border border-accent-border"
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            >
              <span className="font-mono text-[11px] uppercase tracking-widest text-accent mb-4">
                Answer
              </span>
              <p className="text-[15px] sm:text-base text-ink leading-relaxed">
                {card.back}
              </p>
            </div>
          </motion.div>
        </button>
      </div>

      <div className="flex items-center justify-center gap-5 mt-10">
        <button
          type="button"
          onClick={prevCard}
          disabled={currentIndex === 0}
          aria-label="Previous card"
          className="btn-ghost p-2.5"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="font-mono text-xs text-ink-muted">
          Space to flip &middot; Arrows to navigate
        </span>
        <button
          type="button"
          onClick={nextCard}
          disabled={currentIndex === actualCards.length - 1}
          aria-label="Next card"
          className="btn-ghost p-2.5"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
