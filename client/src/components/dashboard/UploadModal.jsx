import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Loader2, CheckCircle2 } from 'lucide-react';
import { MAX_FILE_SIZE } from '@/lib/constants';
import toast from 'react-hot-toast';

const validateFile = (f) => {
  const isPdf = f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) {
    toast.error('Only PDF files are accepted');
    return false;
  }
  if (f.size > MAX_FILE_SIZE) {
    toast.error('File must be under 10 MB');
    return false;
  }
  return true;
};

export default function UploadModal({ isOpen, onClose, onUpload }) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleClose = useCallback((doc) => {
    if (uploading) return;
    setFile(null);
    setDragActive(false);
    onClose(doc);
  }, [uploading, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleClose]);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const f = e.dataTransfer.files[0];
    if (f && validateFile(f)) setFile(f);
  }, []);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f && validateFile(f)) setFile(f);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const doc = await onUpload(file);
      setFile(null);
      onClose(doc);
    } catch {
      // Toast handled in hook
    } finally {
      setUploading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => handleClose()}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="upload-dialog-title"
            initial={{ scale: 0.97, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.97, opacity: 0, y: 8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[480px] rounded-2xl bg-surface border border-border-strong p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 id="upload-dialog-title" className="text-lg font-semibold text-ink">
                  Upload PDF
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">Maximum file size 10 MB, text-selectable PDFs work best.</p>
              </div>
              <button
                type="button"
                onClick={() => handleClose()}
                disabled={uploading}
                aria-label="Close modal"
                className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`relative rounded-xl border border-dashed p-10 text-center transition-colors ${
                dragActive
                  ? 'border-accent bg-accent-soft'
                  : 'border-border-strong bg-surface-inset hover:border-ink-muted'
              }`}
            >
              <input
                type="file"
                accept=".pdf,application/pdf"
                aria-label="Choose PDF file"
                disabled={uploading}
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              {file ? (
                <div className="flex flex-col items-center gap-3">
                  <CheckCircle2 className="w-8 h-8 text-success" />
                  <div>
                    <p className="text-sm font-medium text-ink break-all">{file.name}</p>
                    <p className="text-xs font-mono text-ink-muted mt-1">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <Upload className={`w-8 h-8 ${dragActive ? 'text-accent' : 'text-ink-muted'}`} />
                  <div>
                    <p className="text-sm font-medium text-ink">Drop your PDF here</p>
                    <p className="text-xs text-ink-muted mt-1">or click to browse your device</p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 mt-6">
              <button
                type="button"
                onClick={() => handleClose()}
                disabled={uploading}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUpload}
                disabled={!file || uploading}
                className="btn-accent"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload & open
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
