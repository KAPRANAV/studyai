import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, User, Loader2, MessageSquare } from 'lucide-react';
import { useAI } from '@/hooks/useAI';

const suggestedQuestions = [
  'Summarize the key concepts',
  'What are the main takeaways?',
  'Explain the hardest section simply',
];

const MAX_LENGTH = 2000;

export default function AiTutorTab({ documentId, messages, onMessagesUpdate }) {
  const { chat } = useAI();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;

    const userMsg = { role: 'user', content: msg, id: `u-${Date.now()}` };
    const updated = [...messages, userMsg];
    onMessagesUpdate(updated);
    setInput('');
    setLoading(true);

    try {
      const res = await chat(documentId, msg);
      onMessagesUpdate([
        ...updated,
        { role: 'assistant', content: res.response || res.message, id: `a-${Date.now()}` },
      ]);
    } catch {
      onMessagesUpdate(messages);
      setInput(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const inputBar = (
    <div className="p-4 sm:px-6 border-t border-border bg-bg shrink-0">
      <div className="max-w-[720px] mx-auto flex items-center gap-2.5">
        <input
          type="text"
          value={input}
          maxLength={MAX_LENGTH}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question about this document..."
          disabled={loading}
          aria-label="Ask a question about this document"
          className="form-input pl-4"
        />
        <button
          type="button"
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading}
          aria-label="Send message"
          className="btn-accent px-3.5 py-2.5 shrink-0"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );

  if (messages.length === 0 && !loading) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-accent-soft border border-accent-border/60 flex items-center justify-center mb-5">
            <MessageSquare className="w-5 h-5 text-accent" />
          </div>
          <h2 className="font-display text-2xl font-medium text-ink mb-2">AI tutor</h2>
          <p className="text-sm text-ink-secondary max-w-sm mb-7">
            Ask targeted questions grounded directly in your uploaded document.
          </p>
          <div className="flex flex-wrap gap-2 justify-center max-w-lg">
            {suggestedQuestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="px-3.5 py-2 text-xs font-medium text-ink-secondary bg-surface border border-border rounded-lg hover:bg-surface-hover hover:text-ink hover:border-border-strong transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
        {inputBar}
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 sm:px-6 py-6">
        <div className="max-w-[720px] mx-auto space-y-5">
          {messages.map((msg, i) => {
            const isUser = msg.role === 'user';
            return (
              <motion.div
                key={msg._id || msg.id || i}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16 }}
                className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                  isUser ? 'bg-surface-hover text-ink-secondary' : 'bg-accent-soft text-accent'
                }`}>
                  {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                </span>
                <div className={`max-w-[82%] px-4 py-3 rounded-2xl text-sm leading-[1.65] whitespace-pre-wrap ${
                  isUser
                    ? 'bg-surface-hover text-ink rounded-tr-sm'
                    : 'bg-surface border border-border text-ink-secondary rounded-tl-sm'
                }`}>
                  {msg.content}
                </div>
              </motion.div>
            );
          })}

          {loading && (
            <div className="flex gap-3">
              <span className="w-7 h-7 rounded-full bg-accent-soft text-accent flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5" />
              </span>
              <div className="surface-card px-4 py-3.5 space-y-2 w-56">
                <div className="skeleton h-3 w-full" />
                <div className="skeleton h-3 w-4/5" />
              </div>
            </div>
          )}
        </div>
      </div>

      {inputBar}
    </div>
  );
}
