import { useNavigate } from 'react-router-dom';
import { FileText, Trash2, ArrowUpRight, Upload } from 'lucide-react';
import { DocumentSkeleton } from '@/components/common/SkeletonLoader';

const formatFileSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function RecentDocuments({ documents, loading, onDelete, onUploadClick }) {
  const navigate = useNavigate();

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-ink">Documents</h2>
        <span className="text-xs font-mono text-ink-muted">
          {documents.length} {documents.length === 1 ? 'file' : 'files'}
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => <DocumentSkeleton key={i} />)}
        </div>
      ) : documents.length === 0 ? (
        <div className="surface-card p-10 sm:p-14 text-center flex flex-col items-center">
          <div className="w-11 h-11 rounded-xl bg-surface-hover border border-border flex items-center justify-center mb-4">
            <FileText className="w-5 h-5 text-ink-secondary" />
          </div>
          <h3 className="text-base font-semibold text-ink mb-1.5">Your library is empty</h3>
          <p className="text-sm text-ink-secondary max-w-xs mb-6">
            Upload a lecture deck, paper, or textbook chapter as a PDF to generate notes, flashcards, and quizzes.
          </p>
          <button type="button" onClick={onUploadClick} className="btn-ghost">
            <Upload className="w-4 h-4" />
            Upload your first PDF
          </button>
        </div>
      ) : (
        <div className="surface-card divide-y divide-border overflow-hidden">
          {documents.map((doc) => (
            <article
              key={doc._id}
              onClick={() => navigate(`/study/${doc._id}`)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(`/study/${doc._id}`);
                }
              }}
              tabIndex={0}
              role="link"
              className="group flex items-center gap-4 px-5 py-4 hover:bg-surface-hover transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded-lg bg-accent-soft border border-accent-border/60 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4 text-accent" />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-ink truncate group-hover:text-accent transition-colors">
                  {doc.title}
                </h3>
                <p className="text-xs text-ink-muted mt-0.5 font-mono">
                  {doc.pageCount ? `${doc.pageCount}p` : 'PDF'}
                  {doc.fileSize ? ` · ${formatFileSize(doc.fileSize)}` : ''}
                  {' · '}
                  {new Date(doc.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(doc._id);
                  }}
                  aria-label={`Delete ${doc.title}`}
                  title="Delete document"
                  className="p-2 rounded-lg text-ink-muted hover:text-danger hover:bg-danger-soft transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <ArrowUpRight className="w-4 h-4 text-ink-muted group-hover:text-ink transition-colors ml-0.5" />
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
