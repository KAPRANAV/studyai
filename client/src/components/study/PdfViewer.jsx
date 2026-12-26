import { useState, useMemo, useRef, useEffect } from 'react';
import {
  FileText,
  AlignLeft,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
  Copy,
  Search,
  X,
  Minus,
  Plus,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const highlightMatches = (text, query) => {
  if (!query) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="bg-accent/25 text-ink rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
};

export default function PdfViewer({ document, pdfUrl, pdfStatus }) {
  const containerRef = useRef(null);
  const [viewMode, setViewMode] = useState('pdf');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fontSize, setFontSize] = useState(15);
  const [searchQuery, setSearchQuery] = useState('');

  const isPdfReady = pdfStatus === 'ready' && Boolean(pdfUrl);
  const effectiveMode = pdfStatus === 'error' ? 'text' : viewMode;

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(window.document.fullscreenElement === containerRef.current));
    };
    window.document.addEventListener('fullscreenchange', onFsChange);
    return () => window.document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const paragraphs = useMemo(() => {
    if (!document?.content) return [];
    return document.content.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  }, [document]);

  const { wordCount, readingMinutes } = useMemo(() => {
    if (!document?.content) return { wordCount: 0, readingMinutes: 0 };
    const words = document.content.trim().split(/\s+/).filter(Boolean).length;
    return { wordCount: words, readingMinutes: Math.max(1, Math.round(words / 220)) };
  }, [document]);

  const trimmedQuery = searchQuery.trim();
  const matchCount = useMemo(() => {
    if (!trimmedQuery || !document?.content) return 0;
    const escaped = trimmedQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return (document.content.match(new RegExp(escaped, 'gi')) || []).length;
  }, [trimmedQuery, document]);

  const handleDownload = () => {
    if (!pdfUrl) return;
    const link = window.document.createElement('a');
    link.href = pdfUrl;
    link.download = document?.fileName || `${document?.title || 'document'}.pdf`;
    window.document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleOpenTab = () => {
    if (!pdfUrl) return;
    window.open(pdfUrl, '_blank', 'noopener,noreferrer');
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!window.document.fullscreenElement && containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      } else if (window.document.fullscreenElement && window.document.exitFullscreen) {
        await window.document.exitFullscreen();
      }
    } catch {
      toast.error('Fullscreen is unavailable in this browser');
    }
  };

  const handleCopyText = () => {
    if (!document?.content) return;
    navigator.clipboard.writeText(document.content)
      .then(() => toast.success('Extracted text copied'))
      .catch(() => toast.error('Unable to copy text'));
  };

  const iframeSrc = pdfUrl ? `${pdfUrl}#toolbar=1&navpanes=0&view=FitH` : '';

  return (
    <div ref={containerRef} className="h-full flex flex-col bg-surface-inset">
      {/* Toolbar */}
      <div className="h-12 px-3 sm:px-5 border-b border-border bg-bg/95 flex items-center justify-between gap-3 shrink-0">
        {/* Mode Switcher */}
        <div className="inline-flex items-center p-0.5 rounded-lg bg-surface border border-border shrink-0">
          <button
            type="button"
            disabled={pdfStatus === 'error'}
            onClick={() => setViewMode('pdf')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              effectiveMode === 'pdf'
                ? 'bg-surface-hover text-ink'
                : 'text-ink-muted hover:text-ink-secondary'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('text')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              effectiveMode === 'text'
                ? 'bg-surface-hover text-ink'
                : 'text-ink-muted hover:text-ink-secondary'
            }`}
          >
            <AlignLeft className="w-3.5 h-3.5" />
            <span>Text</span>
          </button>
        </div>

        {/* Center metadata / text search */}
        {effectiveMode === 'text' ? (
          <div className="flex items-center gap-2 flex-1 max-w-[300px] mx-auto">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find in text..."
                aria-label="Find in extracted text"
                className="w-full h-7 pl-8 pr-7 rounded-md bg-surface border border-border text-xs text-ink placeholder:text-ink-muted outline-none focus:border-accent-border"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            {trimmedQuery && (
              <span className="font-mono text-[11px] text-ink-muted shrink-0">
                {matchCount}
              </span>
            )}
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-2 text-xs font-mono text-ink-muted truncate">
            <span className="truncate max-w-[260px]">{document?.fileName || document?.title}</span>
            {document?.pageCount ? <span>&middot; {document.pageCount}p</span> : null}
            {readingMinutes ? <span>&middot; ~{readingMinutes} min read</span> : null}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          {effectiveMode === 'text' ? (
            <>
              <div className="hidden sm:inline-flex items-center gap-0.5 mr-1 px-1 py-0.5 rounded-md bg-surface border border-border">
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.max(13, s - 1))}
                  aria-label="Decrease text size"
                  title="Decrease text size"
                  className="p-1 text-ink-muted hover:text-ink cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="font-mono text-[11px] text-ink-secondary w-7 text-center">
                  {fontSize}
                </span>
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.min(20, s + 1))}
                  aria-label="Increase text size"
                  title="Increase text size"
                  className="p-1 text-ink-muted hover:text-ink cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
              <button
                type="button"
                onClick={handleCopyText}
                aria-label="Copy extracted text"
                title="Copy text"
                className="p-1.5 rounded-md text-ink-secondary hover:text-ink hover:bg-surface transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={!isPdfReady}
                onClick={handleOpenTab}
                aria-label="Open PDF in new tab"
                title="Open in new tab"
                className="p-1.5 rounded-md text-ink-secondary hover:text-ink hover:bg-surface transition-colors cursor-pointer disabled:opacity-40"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={!isPdfReady}
                onClick={handleDownload}
                aria-label="Download PDF"
                title="Download PDF"
                className="p-1.5 rounded-md text-ink-secondary hover:text-ink hover:bg-surface transition-colors cursor-pointer disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="p-1.5 rounded-md text-ink-secondary hover:text-ink hover:bg-surface transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 relative">
        {effectiveMode === 'pdf' && pdfStatus === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center bg-surface-inset">
            <LoadingSpinner size="md" text="Loading PDF..." />
          </div>
        )}

        {effectiveMode === 'pdf' && isPdfReady && (
          <iframe
            key={pdfUrl}
            src={iframeSrc}
            title={document?.title || 'PDF viewer'}
            className="w-full h-full border-none bg-[#23262d]"
          />
        )}

        {effectiveMode === 'text' && (
          <div className="h-full overflow-y-auto px-5 sm:px-8 py-8 sm:py-10">
            <article className="max-w-[720px] mx-auto surface-card p-6 sm:p-10 space-y-5">
              <header className="pb-5 border-b border-border space-y-1.5">
                {pdfStatus === 'error' && (
                  <p className="font-mono text-[11px] uppercase tracking-wider text-warning mb-2">
                    Original PDF unavailable &middot; Showing extracted text
                  </p>
                )}
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink leading-snug">
                  {document?.title || 'Untitled document'}
                </h2>
                <p className="text-xs font-mono text-ink-muted">
                  {document?.pageCount ? `${document.pageCount} pages` : 'PDF'}
                  {wordCount ? ` · ${wordCount.toLocaleString()} words` : ''}
                  {readingMinutes ? ` · ~${readingMinutes} min read` : ''}
                </p>
              </header>

              {paragraphs.length > 0 ? (
                <div className="space-y-4">
                  {paragraphs.map((paragraph, i) => (
                    <p
                      key={i}
                      style={{ fontSize: `${fontSize}px` }}
                      className="leading-[1.8] text-ink-secondary whitespace-pre-wrap"
                    >
                      {trimmedQuery ? highlightMatches(paragraph, trimmedQuery) : paragraph}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-ink-muted py-12 text-center">
                  No extractable text available for this document.
                </p>
              )}
            </article>
          </div>
        )}
      </div>
    </div>
  );
}
