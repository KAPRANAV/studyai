import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDocuments } from '@/hooks/useDocuments';
import { useProgress } from '@/hooks/useProgress';
import PageTransition from '@/components/common/PageTransition';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import PdfViewer from '@/components/study/PdfViewer';
import SmartNotesTab from '@/components/study/SmartNotesTab';
import FlashcardsTab from '@/components/study/FlashcardsTab';
import QuizTab from '@/components/study/QuizTab';
import AiTutorTab from '@/components/study/AiTutorTab';
import ProgressTab from '@/components/study/ProgressTab';
import {
  FileText, ArrowLeft, BookOpen, Layers, Brain, MessageSquare, BarChart3,
} from 'lucide-react';
import { STUDY_TABS } from '@/lib/constants';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const tabs = [
  { id: STUDY_TABS.DOCUMENT, label: 'Document', icon: FileText },
  { id: STUDY_TABS.NOTES, label: 'Notes', icon: BookOpen },
  { id: STUDY_TABS.FLASHCARDS, label: 'Flashcards', icon: Layers },
  { id: STUDY_TABS.QUIZ, label: 'Quiz', icon: Brain },
  { id: STUDY_TABS.TUTOR, label: 'Tutor', icon: MessageSquare },
  { id: STUDY_TABS.PROGRESS, label: 'Stats', icon: BarChart3 },
];

export default function StudyRoomPage() {
  const { documentId } = useParams();
  const navigate = useNavigate();
  const { getDocument } = useDocuments();
  const { recordSession } = useProgress();

  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(STUDY_TABS.DOCUMENT);

  // Scoped by docId so a previous document's PDF can never flash while loading
  const [pdfState, setPdfState] = useState({ docId: null, url: null, status: 'loading' });

  const [notes, setNotes] = useState(null);
  const [flashcards, setFlashcards] = useState(null);
  const [flashcardsVersion, setFlashcardsVersion] = useState(0);
  const [quiz, setQuiz] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);

  useEffect(() => {
    if (!documentId) return;
    let cancelled = false;
    let blobUrl = null;

    const fetchAll = async () => {
      try {
        setLoading(true);
        setError(null);
        setDocument(null);
        setNotes(null);
        setFlashcards(null);
        setQuiz(null);
        setChatMessages([]);
        setPdfState({ docId: documentId, url: null, status: 'loading' });

        // Kick off PDF download in parallel with document metadata & study data
        const pdfPromise = api
          .get(`/documents/${documentId}/file`, { responseType: 'blob' })
          .then((res) => {
            if (cancelled) return;
            blobUrl = URL.createObjectURL(res.data);
            setPdfState({ docId: documentId, url: blobUrl, status: 'ready' });
          })
          .catch(() => {
            if (cancelled) return;
            setPdfState({ docId: documentId, url: null, status: 'error' });
          });

        const doc = await getDocument(documentId);
        if (cancelled) return;

        setDocument(doc);
        recordSession(documentId);

        const [notesRes, flashcardsRes, chatRes, quizRes] = await Promise.allSettled([
          api.get(`/ai/notes/${documentId}`),
          api.get(`/ai/flashcards/${documentId}`),
          api.get(`/ai/chat/${documentId}`),
          api.get(`/ai/quiz/${documentId}`),
        ]);

        if (cancelled) return;
        setNotes(notesRes.status === 'fulfilled' ? notesRes.value.data.notes || null : null);
        setFlashcards(flashcardsRes.status === 'fulfilled' ? flashcardsRes.value.data.flashcards || null : null);
        setChatMessages(chatRes.status === 'fulfilled' ? chatRes.value.data.messages || [] : []);
        setQuiz(quizRes.status === 'fulfilled' ? quizRes.value.data.quiz || null : null);

        await pdfPromise;
      } catch {
        if (!cancelled) {
          setError('Document not found');
          toast.error('Document not found');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAll();
    return () => {
      cancelled = true;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [documentId, getDocument, recordSession]);

  const wordCount = useMemo(() => {
    if (!document?.content) return null;
    const count = document.content.trim().split(/\s+/).filter(Boolean).length;
    return count >= 1000 ? `${(count / 1000).toFixed(1)}k words` : `${count} words`;
  }, [document]);

  const handleNotesUpdate = useCallback((newNotes) => setNotes(newNotes), []);
  const handleFlashcardsUpdate = useCallback((newCards) => {
    setFlashcards(newCards);
    setFlashcardsVersion((v) => v + 1);
  }, []);
  const handleQuizUpdate = useCallback((newQuiz) => setQuiz(newQuiz), []);
  const handleChatMessagesUpdate = useCallback((newMessages) => setChatMessages(newMessages), []);

  const currentPdfUrl = pdfState.docId === documentId ? pdfState.url : null;
  const currentPdfStatus = pdfState.docId === documentId ? pdfState.status : 'loading';

  const renderOtherTab = () => {
    switch (activeTab) {
      case STUDY_TABS.NOTES:
        return (
          <SmartNotesTab
            key={`notes-${documentId}-${notes?._id || 'empty'}`}
            documentId={documentId}
            notes={notes}
            onNotesUpdate={handleNotesUpdate}
          />
        );
      case STUDY_TABS.FLASHCARDS:
        return (
          <FlashcardsTab
            key={`cards-${documentId}-${flashcardsVersion}`}
            documentId={documentId}
            cards={flashcards}
            onCardsUpdate={handleFlashcardsUpdate}
          />
        );
      case STUDY_TABS.QUIZ:
        return (
          <QuizTab
            key={`quiz-${documentId}-${quiz?._id || 'empty'}`}
            documentId={documentId}
            quiz={quiz}
            onQuizUpdate={handleQuizUpdate}
          />
        );
      case STUDY_TABS.TUTOR:
        return (
          <AiTutorTab
            documentId={documentId}
            messages={chatMessages}
            onMessagesUpdate={handleChatMessagesUpdate}
          />
        );
      case STUDY_TABS.PROGRESS:
        return <ProgressTab documentId={documentId} />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <LoadingSpinner size="lg" text="Loading document..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] gap-4 px-6 text-center">
        <p className="text-sm text-ink-secondary">{error}</p>
        <button type="button" onClick={() => navigate('/dashboard')} className="btn-ghost">
          <ArrowLeft className="w-4 h-4" />
          Back to dashboard
        </button>
      </div>
    );
  }

  return (
    <PageTransition className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Document Header */}
      <div className="h-14 border-b border-border bg-bg px-4 sm:px-6 flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          aria-label="Back to dashboard"
          className="p-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-surface transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <FileText className="w-4 h-4 text-accent shrink-0" />
          <h1 className="text-sm font-semibold text-ink truncate">
            {document?.title || 'Untitled document'}
          </h1>
        </div>

        <div className="ml-auto hidden sm:flex items-center gap-3 text-xs font-mono text-ink-muted shrink-0">
          {document?.pageCount && <span>{document.pageCount} pages</span>}
          {document?.pageCount && wordCount && <span className="text-border-strong">&middot;</span>}
          {wordCount && <span>{wordCount}</span>}
        </div>
      </div>

      {/* Tab Bar */}
      <nav
        aria-label="Study modes"
        className="border-b border-border bg-bg px-2 sm:px-6 flex items-center sm:justify-center overflow-x-auto shrink-0"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive ? 'text-ink' : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              <tab.icon className={`w-4 h-4 ${isActive ? 'text-accent' : ''}`} />
              <span>{tab.label}</span>
              {isActive && (
                <motion.div
                  layoutId="study-tab-indicator"
                  className="absolute bottom-0 inset-x-2 h-[2px] bg-accent rounded-t-full"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Active View — Keep PdfViewer mounted to eliminate iframe reload flash on tab switch */}
      <div className="flex-1 min-h-0 relative">
        <div className={activeTab === STUDY_TABS.DOCUMENT ? 'h-full' : 'hidden'}>
          <PdfViewer
            document={document}
            pdfUrl={currentPdfUrl}
            pdfStatus={currentPdfStatus}
          />
        </div>

        {activeTab !== STUDY_TABS.DOCUMENT && (
          <div className="h-full overflow-y-auto">
            {renderOtherTab()}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
