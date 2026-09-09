import { useLocation, useNavigate } from 'react-router-dom';
import ResultsDisplay from '../components/ResultsDisplay.jsx';

export default function ResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { results, resumeInfo } = location.state || {};

  if (!results) {
    return (
      <div className="results-page results-page--empty">
        <div className="results-empty glass-card animate-fade-in-up">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <h2>No Results Found</h2>
          <p>Upload a resume and paste a job description to generate tailored content.</p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Go to Home
          </button>
        </div>

        <style>{`
          .results-page--empty {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 60vh;
          }

          .results-empty {
            text-align: center;
            padding: var(--space-12);
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: var(--space-4);
            max-width: 400px;
          }

          .results-empty h2 {
            font-size: var(--font-xl);
            font-weight: 600;
          }

          .results-empty p {
            color: var(--text-secondary);
            font-size: var(--font-sm);
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="results-page">
      <header className="results-header animate-fade-in">
        <div className="results-header__left">
          <button className="btn btn-ghost" onClick={() => navigate('/')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            New Application
          </button>
        </div>
        <div className="results-header__center">
          <h1 className="results-header__title">Your Tailored Application</h1>
          {resumeInfo && (
            <p className="results-header__meta">
              Generated from <strong>{resumeInfo.filename}</strong>
            </p>
          )}
        </div>
        <div className="results-header__right"></div>
      </header>

      <div className="results-body">
        <ResultsDisplay data={results} />
      </div>

      <style>{`
        .results-page {
          padding: var(--space-8) 0 var(--space-16);
        }

        .results-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-8);
        }

        .results-header__center {
          text-align: center;
        }

        .results-header__title {
          font-size: var(--font-2xl);
          font-weight: 700;
        }

        .results-header__meta {
          font-size: var(--font-sm);
          color: var(--text-muted);
          margin-top: var(--space-1);
        }

        .results-header__meta strong {
          color: var(--text-secondary);
        }

        .results-header__left,
        .results-header__right {
          flex: 1;
        }

        .results-header__right {
          display: flex;
          justify-content: flex-end;
        }

        .results-body {
          max-width: 800px;
          margin: 0 auto;
        }

        @media (max-width: 768px) {
          .results-header {
            flex-direction: column;
            gap: var(--space-3);
          }
        }
      `}</style>
    </div>
  );
}
