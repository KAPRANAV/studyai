import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useDocuments } from '@/hooks/useDocuments';
import { useProgress } from '@/hooks/useProgress';
import WelcomeCard from '@/components/dashboard/WelcomeCard';
import StatsOverview from '@/components/dashboard/StatsOverview';
import RecentDocuments from '@/components/dashboard/RecentDocuments';
import StudyChart from '@/components/dashboard/StudyChart';
import UploadModal from '@/components/dashboard/UploadModal';
import PageTransition from '@/components/common/PageTransition';

export default function DashboardPage() {
  const { user } = useAuth();
  const { documents, loading, fetchDocuments, uploadDocument, deleteDocument } = useDocuments();
  const { progress, fetchProgress } = useProgress();
  const [showUpload, setShowUpload] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDocuments();
    fetchProgress();
  }, [fetchDocuments, fetchProgress]);

  const handleUploadClose = useCallback((doc) => {
    setShowUpload(false);
    if (doc?._id) {
      navigate(`/study/${doc._id}`);
    }
  }, [navigate]);

  const handleDelete = useCallback(async (id) => {
    await deleteDocument(id);
    fetchProgress();
  }, [deleteDocument, fetchProgress]);

  return (
    <PageTransition>
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 space-y-10">
        <WelcomeCard
          user={user}
          progress={progress}
          onUploadClick={() => setShowUpload(true)}
        />

        <StatsOverview progress={progress} documentCount={documents.length} />

        <div className="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-8 items-start">
          <RecentDocuments
            documents={documents}
            loading={loading}
            onDelete={handleDelete}
            onUploadClick={() => setShowUpload(true)}
          />
          <StudyChart progress={progress} />
        </div>
      </div>

      <UploadModal
        isOpen={showUpload}
        onClose={handleUploadClose}
        onUpload={uploadDocument}
      />
    </PageTransition>
  );
}
