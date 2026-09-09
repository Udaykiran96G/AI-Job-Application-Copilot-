import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ResumeUpload from '../components/ResumeUpload.jsx';
import JobDescriptionForm from '../components/JobDescriptionForm.jsx';
import { generateApplication } from '../api/client.js';

export default function HomePage() {
  const [step, setStep] = useState(1);
  const [resumeInfo, setResumeInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleUploadSuccess = (result) => {
    setResumeInfo(result);
    setStep(2);
  };

  const handleGenerate = async (jobDescription) => {
    setLoading(true);
    setError('');
    try {
      const result = await generateApplication(resumeInfo.resumeId, jobDescription);
      navigate('/results', { state: { results: result, resumeInfo } });
    } catch (err) {
      setError(err.message || 'Generation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-page">
      {/* Hero */}
      <header className="hero">
        <div className="hero__badge animate-fade-in">AI-Powered</div>
        <h1 className="hero__title animate-fade-in-up">
          Job Application <span className="hero__title--accent">Copilot</span>
        </h1>
        <p className="hero__subtitle animate-fade-in-up delay-1">
          Upload your resume, paste a job description, and get AI-tailored application
          materials in seconds — powered by Gemini.
        </p>
      </header>

      {/* Steps */}
      <div className="steps-container">
        <div className="steps-indicator">
          <div className={`step-dot ${step >= 1 ? 'step-dot--active' : ''}`}>
            <span>1</span>
          </div>
          <div className={`step-line ${step >= 2 ? 'step-line--active' : ''}`}></div>
          <div className={`step-dot ${step >= 2 ? 'step-dot--active' : ''}`}>
            <span>2</span>
          </div>
        </div>

        {/* Step 1: Upload */}
        {step === 1 && (
          <div className="step-content">
            <h2 className="step-content__title">Upload Your Resume</h2>
            <p className="step-content__desc">
              We'll parse and index your experience so the AI can reference real data.
            </p>
            <ResumeUpload onUploadSuccess={handleUploadSuccess} />
          </div>
        )}

        {/* Step 2: Job Description */}
        {step === 2 && (
          <div className="step-content">
            <div className="step-content__uploaded animate-fade-in">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <span>
                <strong>{resumeInfo?.filename}</strong> uploaded — {resumeInfo?.chunkCount} chunks indexed
              </span>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => { setStep(1); setResumeInfo(null); }}
              >
                Change
              </button>
            </div>
            <h2 className="step-content__title">Paste the Job Description</h2>
            <p className="step-content__desc">
              The AI will match your experience to this role and generate tailored content.
            </p>
            <JobDescriptionForm onSubmit={handleGenerate} loading={loading} />
          </div>
        )}

        {error && (
          <div className="home-error animate-fade-in">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            {error}
          </div>
        )}
      </div>

      <style>{`
        .home-page {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: var(--space-16) 0 var(--space-12);
        }

        /* ── Hero ─── */
        .hero {
          text-align: center;
          max-width: 680px;
          margin-bottom: var(--space-12);
        }

        .hero__badge {
          display: inline-block;
          padding: var(--space-1) var(--space-4);
          font-size: var(--font-xs);
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          background: var(--accent-gradient);
          color: white;
          border-radius: var(--radius-full);
          margin-bottom: var(--space-4);
        }

        .hero__title {
          font-size: var(--font-5xl);
          font-weight: 800;
          line-height: 1.15;
          margin-bottom: var(--space-4);
        }

        .hero__title--accent {
          background: var(--accent-gradient);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero__subtitle {
          font-size: var(--font-lg);
          color: var(--text-secondary);
          line-height: 1.7;
        }

        /* ── Steps ─── */
        .steps-container {
          width: 100%;
          max-width: 640px;
        }

        .steps-indicator {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0;
          margin-bottom: var(--space-8);
        }

        .step-dot {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: var(--font-sm);
          font-weight: 700;
          background: rgba(255, 255, 255, 0.06);
          color: var(--text-muted);
          border: 2px solid var(--glass-border);
          transition: all var(--transition-base);
        }

        .step-dot--active {
          background: var(--accent-gradient);
          color: white;
          border-color: transparent;
          box-shadow: 0 0 20px var(--accent-glow);
        }

        .step-line {
          width: 80px;
          height: 2px;
          background: var(--glass-border);
          transition: background var(--transition-base);
        }

        .step-line--active {
          background: var(--accent-solid);
        }

        .step-content {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .step-content__title {
          font-size: var(--font-2xl);
          font-weight: 700;
          text-align: center;
        }

        .step-content__desc {
          font-size: var(--font-sm);
          color: var(--text-secondary);
          text-align: center;
          margin-bottom: var(--space-2);
        }

        .step-content__uploaded {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3) var(--space-4);
          background: var(--success-bg);
          border-radius: var(--radius-sm);
          font-size: var(--font-sm);
          color: var(--text-secondary);
        }

        .step-content__uploaded strong {
          color: var(--success);
        }

        .home-error {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-top: var(--space-4);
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
