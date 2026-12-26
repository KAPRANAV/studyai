import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ChevronDown, ChevronRight, Copy, Loader2, BookOpen } from 'lucide-react';
import { useAI } from '@/hooks/useAI';
import toast from 'react-hot-toast';

export default function SmartNotesTab({ documentId, notes, onNotesUpdate }) {
  const { generateNotes, loading } = useAI();
  const [expanded, setExpanded] = useState(() => ({ 0: true }));

  const handleGenerate = async () => {
    try {
      const result = await generateNotes(documentId);
      setExpanded({ 0: true });
      onNotesUpdate(result);
    } catch {
      // Toast handled in hook
    }
  };

  const toggleSection = (idx) => {
    setExpanded((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleAll = () => {
    const sections = notes?.sections || [];
    const allOpen = sections.length > 0 && sections.every((_, i) => expanded[i]);
    if (allOpen) {
      setExpanded({});
    } else {
      const next = {};
      sections.forEach((_, i) => { next[i] = true; });
      setExpanded(next);
    }
  };

  const copyAll = () => {
    if (!notes) return;
    let text = `TL;DR: ${notes.tldr || ''}\n\n`;
    (notes.sections || []).forEach((s) => {
      text += `## ${s.heading}\n`;
      (s.bullets || []).forEach((b) => { text += `- ${b}\n`; });
      if (s.keyTerms?.length) text += `Key terms: ${s.keyTerms.join(', ')}\n`;
      text += '\n';
    });
    navigator.clipboard.writeText(text)
      .then(() => toast.success('Notes copied to clipboard'))
      .catch(() => toast.error('Unable to copy notes'));
  };

  if (loading) {
    return (
      <div className="max-w-[740px] mx-auto px-5 py-10 space-y-6">
        <div className="flex items-center gap-2.5 text-sm text-accent font-medium">
          <Loader2 className="w-4 h-4 animate-spin" />
          Generating structured notes...
        </div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-2.5">
            <div className="skeleton h-5 w-1/3" />
            <div className="skeleton h-3.5 w-full" />
            <div className="skeleton h-3.5 w-5/6" />
          </div>
        ))}
      </div>
    );
  }

  if (!notes) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[420px] px-6 py-12 text-center">
        <div className="w-12 h-12 rounded-xl bg-accent-soft border border-accent-border/60 flex items-center justify-center mb-5">
          <BookOpen className="w-5 h-5 text-accent" />
        </div>
        <h2 className="font-display text-2xl font-medium text-ink mb-2">Smart notes</h2>
        <p className="text-sm text-ink-secondary max-w-sm mb-7">
          Generate a concise TL;DR, organized sections, and key terminology from this document.
        </p>
        <button type="button" onClick={handleGenerate} className="btn-accent">
          <Sparkles className="w-4 h-4" />
          Generate notes
        </button>
      </div>
    );
  }

  const sections = notes.sections || [];
  const allOpen = sections.length > 0 && sections.every((_, i) => expanded[i]);

  return (
    <div className="max-w-[760px] mx-auto px-5 sm:px-6 py-10 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-medium text-ink">Smart notes</h2>
        <div className="flex items-center gap-2">
          {sections.length > 1 && (
            <button
              type="button"
              onClick={toggleAll}
              className="text-xs font-medium text-ink-secondary hover:text-ink px-2.5 py-1.5 rounded-lg hover:bg-surface transition-colors cursor-pointer"
            >
              {allOpen ? 'Collapse all' : 'Expand all'}
            </button>
          )}
          <button
            type="button"
            onClick={copyAll}
            aria-label="Copy all notes"
            title="Copy all notes"
            className="p-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface transition-colors cursor-pointer"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleGenerate}
            aria-label="Regenerate notes"
            title="Regenerate notes"
            className="p-2 rounded-lg text-ink-secondary hover:text-accent hover:bg-surface transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
          </button>
        </div>
      </div>

      {notes.tldr && (
        <div className="surface-card p-6 border-l-2 border-l-accent">
          <p className="font-mono text-[11px] uppercase tracking-widest text-accent mb-2">TL;DR</p>
          <p className="text-[15px] leading-[1.7] text-ink">{notes.tldr}</p>
        </div>
      )}

      <div className="surface-card divide-y divide-border overflow-hidden">
        {sections.map((section, idx) => {
          const isOpen = Boolean(expanded[idx]);
          return (
            <div key={idx}>
              <button
                type="button"
                onClick={() => toggleSection(idx)}
                aria-expanded={isOpen}
                className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-surface-hover transition-colors cursor-pointer"
              >
                {isOpen
                  ? <ChevronDown className="w-4 h-4 text-accent shrink-0" />
                  : <ChevronRight className="w-4 h-4 text-ink-muted shrink-0" />
                }
                <span className="text-[15px] font-semibold text-ink">{section.heading}</span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 pl-12 space-y-4">
                      <ul className="space-y-2.5">
                        {(section.bullets || []).map((bullet, bi) => (
                          <li key={bi} className="text-sm leading-[1.7] text-ink-secondary flex gap-2.5">
                            <span className="text-accent mt-1.5 w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      {section.keyTerms?.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-3 border-t border-border">
                          {section.keyTerms.map((term, ti) => (
                            <span
                              key={ti}
                              className="px-2.5 py-1 text-xs font-mono rounded-md bg-surface-inset border border-border text-ink-secondary"
                            >
                              {term}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
