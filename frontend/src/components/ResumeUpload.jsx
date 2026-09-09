import { useState, useRef } from 'react';
import { uploadResume } from '../api/client.js';

const ACCEPTED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];
const MAX_SIZE = 8 * 1024 * 1024;

export default function ResumeUpload({ onUploadSuccess }) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  const inputRef = useRef(null);

  const validateFile = (file) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return 'Unsupported file type. Please upload a PDF, DOCX, or TXT file.';
    }
    if (file.size > MAX_SIZE) {
      return 'File too large. Maximum size is 8 MB.';
    }
    return null;
  };

  const handleFile = async (file) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setFileName(file.name);
    setUploading(true);

    try {
      const result = await uploadResume(file);
      onUploadSuccess(result);
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => setDragActive(false);

  const handleChange = (e) => {
    if (e.target.files?.[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="upload-wrapper animate-fade-in-up">
      <div
        className={`upload-zone glass-card ${dragActive ? 'upload-zone--active' : ''} ${uploading ? 'upload-zone--uploading' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !uploading && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        id="resume-upload-zone"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={handleChange}
          style={{ display: 'none' }}
          id="resume-file-input"
        />

        {uploading ? (
          <div className="upload-zone__uploading">
            <div className="spinner"></div>
            <p className="upload-zone__text">
              Processing <strong>{fileName}</strong>…
            </p>
            <p className="upload-zone__subtext">
              Parsing, chunking, and embedding your resume
            </p>
          </div>
        ) : (
          <div className="upload-zone__idle">
            <div className="upload-zone__icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <p className="upload-zone__text">
              Drop your resume here or <span className="upload-zone__link">browse</span>
            </p>
            <p className="upload-zone__subtext">
              PDF, DOCX, or TXT — up to 8 MB
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="upload-error animate-fade-in" id="upload-error">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          {error}
        </div>
      )}

      <style>{`
        .upload-wrapper {
          width: 100%;
        }

        .upload-zone {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 200px;
          padding: var(--space-10);
          cursor: pointer;
          text-align: center;
          transition: all var(--transition-base);
          border-style: dashed;
        }

        .upload-zone:hover {
          border-color: var(--accent-solid);
          background: rgba(139, 92, 246, 0.04);
        }

        .upload-zone--active {
          border-color: var(--accent-solid);
          background: rgba(139, 92, 246, 0.08);
          box-shadow: var(--shadow-glow);
        }

        .upload-zone--uploading {
          cursor: default;
          pointer-events: none;
        }

        .upload-zone__idle,
        .upload-zone__uploading {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-3);
        }

        .upload-zone__icon {
          color: var(--text-muted);
          transition: color var(--transition-base);
        }

        .upload-zone:hover .upload-zone__icon {
          color: var(--accent-solid);
        }

        .upload-zone__text {
          font-size: var(--font-lg);
          font-weight: 500;
          color: var(--text-primary);
        }

        .upload-zone__subtext {
          font-size: var(--font-sm);
          color: var(--text-muted);
        }

        .upload-zone__link {
          color: var(--accent-solid);
          text-decoration: underline;
          text-underline-offset: 2px;
        }

        .upload-error {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-top: var(--space-3);
          padding: var(--space-3) var(--space-4);
          background: var(--danger-bg);
          color: var(--danger);
          border-radius: var(--radius-sm);
          font-size: var(--font-sm);
        }
      `}</style>
    </div>
  );
}
