import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, CheckCircle2, XCircle, Trophy, RotateCcw, Loader2, Brain, ArrowRight } from 'lucide-react';
import { useAI } from '@/hooks/useAI';
import { useQuiz } from '@/hooks/useQuiz';
import confetti from 'canvas-confetti';

export default function QuizTab({ documentId, quiz, onQuizUpdate }) {
  const { generateQuiz, loading: generating } = useAI();
  const { submitQuiz, submitting } = useQuiz();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [result, setResult] = useState(null);
  const pendingAnswersRef = useRef(null);

  useEffect(() => {
    return () => {
      pendingAnswersRef.current = null;
    };
  }, []);

  const handleGenerate = async () => {
    try {
      const q = await generateQuiz(documentId, 10);
      setCurrentQ(0);
      setAnswers([]);
      setSelectedAnswer(null);
      setShowFeedback(false);
      setResult(null);
      onQuizUpdate(q);
    } catch {
      // Toast handled in hook
    }
  };

  const finishQuiz = useCallback(async (finalAnswers) => {
    try {
      const res = await submitQuiz(quiz._id, finalAnswers);
      setResult(res);
      if (res.percentage >= 70) {
        confetti({
          particleCount: 80,
          spread: 65,
          origin: { y: 0.6 },
          colors: ['#5ec9ba', '#e8edf4', '#d9a45c'],
        });
      }
    } catch {
      let score = 0;
      finalAnswers.forEach((a, i) => {
        if (a === quiz.questions[i].correctIndex) score++;
      });
      setResult({
        score,
        total: quiz.questions.length,
        percentage: Math.round((score / quiz.questions.length) * 100),
      });
    }
  }, [quiz, submitQuiz]);

  const handleAnswer = (answerIdx) => {
    if (showFeedback || submitting) return;
    setSelectedAnswer(answerIdx);
    setShowFeedback(true);
    const newAnswers = [...answers, answerIdx];
    setAnswers(newAnswers);
    pendingAnswersRef.current = newAnswers;
  };

  const handleNext = () => {
    if (submitting) return;
    const latestAnswers = pendingAnswersRef.current || answers;
    if (currentQ < quiz.questions.length - 1) {
      setCurrentQ((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
    } else {
      finishQuiz(latestAnswers);
    }
  };

  if (generating) {
    return (
      <div className="max-w-[680px] mx-auto px-5 py-10 space-y-4">
        <div className="flex items-center gap-2.5 text-sm text-accent font-medium">
          <Loader2 className="w-4 h-4 animate-spin" />
          Creating quiz questions...
        </div>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton h-14 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[420px] px-6 py-12 text-center">
        <div className="w-12 h-12 rounded-xl bg-accent-soft border border-accent-border/60 flex items-center justify-center mb-5">
          <Brain className="w-5 h-5 text-accent" />
        </div>
        <h2 className="font-display text-2xl font-medium text-ink mb-2">Practice quiz</h2>
        <p className="text-sm text-ink-secondary max-w-sm mb-7">
          Test comprehension with 10 multiple-choice questions and explanations drawn from your PDF.
        </p>
        <button type="button" onClick={handleGenerate} className="btn-accent">
          <Sparkles className="w-4 h-4" />
          Start quiz
        </button>
      </div>
    );
  }

  if (result) {
    const passed = result.percentage >= 70;
    return (
      <div className="max-w-[640px] mx-auto px-6 py-14 text-center space-y-6">
        <div className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${
          passed ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'
        }`}>
          <Trophy className="w-7 h-7" />
        </div>

        <div className="space-y-1.5">
          <p className="font-mono text-5xl font-medium text-ink">{result.percentage}%</p>
          <p className="text-sm text-ink-secondary">
            {result.score} of {result.total} correct
          </p>
          <p className="text-sm text-ink-muted pt-1">
            {result.percentage >= 90
              ? 'Strong mastery of this material.'
              : result.percentage >= 70
                ? 'Solid work. Review missed items to lock them in.'
                : 'Revisit the notes or flashcards and try again.'}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setCurrentQ(0);
              setAnswers([]);
              setSelectedAnswer(null);
              setShowFeedback(false);
              setResult(null);
            }}
            className="btn-ghost"
          >
            Retake same quiz
          </button>
          <button type="button" onClick={handleGenerate} className="btn-accent">
            <RotateCcw className="w-4 h-4" />
            New quiz
          </button>
        </div>
      </div>
    );
  }

  const question = quiz.questions[currentQ];
  const isCorrect = selectedAnswer === question.correctIndex;
  const correctSoFar = answers.filter((a, i) => a === quiz.questions[i]?.correctIndex).length;
  const progressPct = ((currentQ + 1) / quiz.questions.length) * 100;

  return (
    <div className="max-w-[680px] mx-auto px-5 sm:px-6 py-10">
      <div className="flex items-center justify-between font-mono text-xs mb-3">
        <span className="text-ink-muted">
          Question {currentQ + 1} of {quiz.questions.length}
        </span>
        <span className="text-accent">{correctSoFar} correct</span>
      </div>

      <div className="h-1 bg-surface rounded-full overflow-hidden mb-9">
        <motion.div
          className="h-full bg-accent rounded-full"
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        />
      </div>

      <h2 className="text-lg font-semibold text-ink leading-relaxed mb-6">
        {question.question}
      </h2>

      <div className="space-y-3">
        {question.options.map((option, idx) => {
          let stateClasses = 'bg-surface border-border hover:bg-surface-hover hover:border-border-strong';
          if (showFeedback) {
            if (idx === question.correctIndex) {
              stateClasses = 'bg-success-soft border-success/50';
            } else if (idx === selectedAnswer && !isCorrect) {
              stateClasses = 'bg-danger-soft border-danger/50';
            } else {
              stateClasses = 'bg-surface/60 border-border opacity-60';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleAnswer(idx)}
              disabled={showFeedback}
              className={`w-full px-4 py-3.5 rounded-xl border text-left flex items-center gap-3.5 transition-colors ${
                showFeedback ? 'cursor-default' : 'cursor-pointer'
              } ${stateClasses}`}
            >
              <span className="w-7 h-7 rounded-md bg-surface-inset border border-border flex items-center justify-center text-xs font-mono text-ink-muted shrink-0">
                {String.fromCharCode(65 + idx)}
              </span>
              <span className="text-sm text-ink flex-1 leading-snug">{option}</span>
              {showFeedback && idx === question.correctIndex && (
                <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
              )}
              {showFeedback && idx === selectedAnswer && !isCorrect && (
                <XCircle className="w-4 h-4 text-danger shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {showFeedback && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="mt-6 space-y-5"
          >
            {question.explanation && (
              <div className="surface-card p-4 border-l-2 border-l-accent">
                <p className="font-mono text-[11px] uppercase tracking-widest text-accent mb-1.5">
                  Explanation
                </p>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  {question.explanation}
                </p>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                disabled={submitting}
                className="btn-accent"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    {currentQ < quiz.questions.length - 1 ? 'Next question' : 'Finish quiz'}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
