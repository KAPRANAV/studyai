import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import { Mail, Lock, User, ArrowRight, Loader2 } from 'lucide-react';

export default function RegisterForm({ onSwitch }) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(name, email, password);
    } catch {
      // Toast handled in AuthContext
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -12 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <div className="space-y-1.5">
        <h2 className="font-display text-3xl font-medium text-ink">Create account</h2>
        <p className="text-sm text-ink-secondary">Start turning PDFs into study sessions.</p>
      </div>

      <div className="space-y-3.5">
        <label className="block">
          <span className="block text-xs font-medium text-ink-secondary mb-1.5">Full name</span>
          <div className="relative">
            <User className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Your name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="form-input"
            />
          </div>
        </label>

        <label className="block">
          <span className="block text-xs font-medium text-ink-secondary mb-1.5">Email</span>
          <div className="relative">
            <Mail className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="form-input"
            />
          </div>
        </label>

        <label className="block">
          <span className="block text-xs font-medium text-ink-secondary mb-1.5">Password</span>
          <div className="relative">
            <Lock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="password"
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="form-input"
            />
          </div>
        </label>
      </div>

      <button type="submit" disabled={loading} className="btn-accent w-full py-2.5">
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            Create account <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      <p className="text-center text-sm text-ink-secondary">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitch}
          className="text-accent hover:text-accent-hover font-medium cursor-pointer bg-transparent border-none p-0"
        >
          Sign in
        </button>
      </p>
    </motion.form>
  );
}
