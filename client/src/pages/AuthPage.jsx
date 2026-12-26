import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import LoginForm from '@/components/auth/LoginForm';
import RegisterForm from '@/components/auth/RegisterForm';
import PageTransition from '@/components/common/PageTransition';
import { BookOpen, FileText, Layers, Brain, MessageSquare } from 'lucide-react';

const features = [
  { icon: FileText, text: 'Upload lecture PDFs and keep them side by side.' },
  { icon: Layers, text: 'Structured notes and flashcards generated from your text.' },
  { icon: Brain, text: 'Practice quizzes with instant explanations and history.' },
  { icon: MessageSquare, text: 'Ask follow-up questions grounded in the document.' },
];

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const { user, loading } = useAuth();

  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <PageTransition className="min-h-screen bg-bg grid lg:grid-cols-[1.1fr_0.9fr]">
      {/* Editorial Left Column */}
      <aside className="hidden lg:flex flex-col justify-between p-14 border-r border-border bg-surface-inset">
        <div className="inline-flex items-center gap-2.5 text-ink">
          <span className="w-8 h-8 rounded-lg bg-accent-soft border border-accent-border flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-accent" />
          </span>
          <span className="text-[17px] font-semibold tracking-tight">StudyAI</span>
        </div>

        <div className="max-w-lg space-y-10">
          <div className="space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-accent">
              Focused reading & recall
            </p>
            <h1 className="font-display text-5xl font-medium text-ink leading-[1.08]">
              Turn dense PDFs into clear, testable notes.
            </h1>
            <p className="text-base text-ink-secondary leading-relaxed">
              A quiet workspace for reading documents, drilling flashcards, taking quizzes, and asking targeted questions.
            </p>
          </div>

          <ul className="space-y-4 border-t border-border pt-8">
            {features.map((feature) => {
              const FeatureIcon = feature.icon;
              return (
                <li key={feature.text} className="flex items-start gap-3.5 text-sm text-ink-secondary">
                  <FeatureIcon className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{feature.text}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="text-xs text-ink-muted font-mono">
          Powered by Llama 3.1 on Groq
        </p>
      </aside>

      {/* Auth Form Column */}
      <main className="flex flex-col items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-[380px]">
          <div className="lg:hidden flex items-center gap-2.5 mb-10">
            <span className="w-8 h-8 rounded-lg bg-accent-soft border border-accent-border flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-accent" />
            </span>
            <span className="text-[17px] font-semibold tracking-tight text-ink">StudyAI</span>
          </div>

          <AnimatePresence mode="wait">
            {isLogin ? (
              <LoginForm key="login" onSwitch={() => setIsLogin(false)} />
            ) : (
              <RegisterForm key="register" onSwitch={() => setIsLogin(true)} />
            )}
          </AnimatePresence>
        </div>
      </main>
    </PageTransition>
  );
}
