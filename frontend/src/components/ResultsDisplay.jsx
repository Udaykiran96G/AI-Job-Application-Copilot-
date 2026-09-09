import { useState } from 'react';

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard not available */
    }
  };

  return (
    <button className="btn btn-ghost btn-sm" onClick={handleCopy} title="Copy to clipboard">
      {copied ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )}
      {copied ? 'Copied!' : 'Copy'}
    </button>
  );
}

function ScoreRing({ score }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  let color = 'var(--danger)';
  if (score >= 80) color = 'var(--success)';
  else if (score >= 60) color = 'var(--info)';
  else if (score >= 40) color = 'var(--warning)';

  return (
    <div className="score-ring">
      <svg width="130" height="130" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
        <circle
          cx="65" cy="65" r={radius} fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 65 65)"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div className="score-ring__value" style={{ color }}>
        {score}
      </div>
    </div>
  );
}

function Section({ title, children, copyText }) {
  return (
    <div className="results-section glass-card animate-fade-in-up">
      <div className="results-section__header">
        <h3 className="results-section__title">{title}</h3>
        {copyText && <CopyButton text={copyText} />}
      </div>
      <div className="results-section__body">{children}</div>
    </div>
  );
}

function EvidenceAccordion({ evidenceUsed, chunks }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="evidence-accordion glass-card animate-fade-in-up">
      <button className="evidence-accordion__toggle" onClick={() => setOpen(!open)}>
        <span>📎 Evidence Chunks Used ({evidenceUsed?.length || 0})</span>
        <svg
          width="16" height="16" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div className="evidence-accordion__body animate-fade-in">
          {evidenceUsed?.map((idx, i) => (
            <div key={i} className="evidence-chunk">
              <span className="evidence-chunk__label">Chunk {idx}</span>
              <p className="evidence-chunk__text">
                {chunks?.[i]?.text || `Evidence index: ${idx}`}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ResultsDisplay({ data }) {
  if (!data) return null;

  const {
    resumeBullets = [],
    coverLetter = '',
    applicationAnswers = {},
    matchScore = 0,
    matchingSkills = [],
    skillGaps = [],
    evidenceUsed = [],
  } = data;

  return (
    <div className="results-display">
      {/* Match Score */}
      <div className="results-score-card glass-card animate-fade-in-up">
        <ScoreRing score={matchScore} />
        <div className="results-score-info">
          <h2 className="results-score-info__title">Match Score</h2>
          <p className="results-score-info__disclaimer">
            Baseline heuristic based on semantic similarity — not a true hiring score.
          </p>
          <div className="results-tags">
            <div className="results-tags__group">
              <span className="results-tags__label">Matching Skills</span>
              <div className="results-tags__list">
                {matchingSkills.map((s, i) => (
                  <span key={i} className="tag tag-success">{s}</span>
                ))}
                {matchingSkills.length === 0 && <span className="tag tag-info">None identified</span>}
              </div>
            </div>
            <div className="results-tags__group">
              <span className="results-tags__label">Skill Gaps</span>
              <div className="results-tags__list">
                {skillGaps.map((s, i) => (
                  <span key={i} className="tag tag-warning">{s}</span>
                ))}
                {skillGaps.length === 0 && <span className="tag tag-success">No gaps found!</span>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Resume Bullets */}
      <Section title="✨ Tailored Resume Bullets" copyText={resumeBullets.join('\n')}>
        <ul className="results-bullets">
          {resumeBullets.map((b, i) => (
            <li key={i} className="results-bullets__item">{b}</li>
          ))}
        </ul>
      </Section>

      {/* Cover Letter */}
      <Section title="📝 Cover Letter" copyText={coverLetter}>
        <div className="results-cover-letter">
          {coverLetter.split('\n').map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </Section>

      {/* Application Answers */}
      <Section
        title="💬 Application Answers"
        copyText={Object.entries(applicationAnswers).map(([k, v]) => `${k}: ${v}`).join('\n\n')}
      >
        <div className="results-answers">
          {Object.entries(applicationAnswers).map(([question, answer]) => (
            <div key={question} className="results-answers__item">
              <h4 className="results-answers__question">{formatQuestion(question)}</h4>
              <p className="results-answers__answer">{answer}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Evidence Used */}
      <EvidenceAccordion evidenceUsed={evidenceUsed} />

      <style>{`
        .results-display {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
          width: 100%;
        }

        /* ── Score Card ─── */
        .results-score-card {
          display: flex;
          align-items: center;
          gap: var(--space-8);
          padding: var(--space-8);
        }

        @media (max-width: 640px) {
          .results-score-card {
            flex-direction: column;
            text-align: center;
          }
        }

        .score-ring {
          position: relative;
          flex-shrink: 0;
        }

        .score-ring__value {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: var(--font-3xl);
          font-weight: 800;
        }

        .results-score-info {
          flex: 1;
        }

        .results-score-info__title {
          font-size: var(--font-2xl);
          font-weight: 700;
          margin-bottom: var(--space-1);
        }

        .results-score-info__disclaimer {
          font-size: var(--font-xs);
          color: var(--text-muted);
          margin-bottom: var(--space-4);
        }

        .results-tags {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .results-tags__label {
          font-size: var(--font-xs);
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-weight: 600;
        }

        .results-tags__list {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-2);
          margin-top: var(--space-1);
        }

        /* ── Section ─── */
        .results-section {
          padding: var(--space-6);
        }

        .results-section__header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-4);
        }

        .results-section__title {
          font-size: var(--font-xl);
          font-weight: 600;
        }

        /* ── Bullets ─── */
        .results-bullets {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .results-bullets__item {
          padding-left: var(--space-4);
          position: relative;
          line-height: 1.7;
          color: var(--text-secondary);
        }

        .results-bullets__item::before {
          content: '▸';
          position: absolute;
          left: 0;
          color: var(--accent-solid);
        }

        /* ── Cover Letter ─── */
        .results-cover-letter {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
          line-height: 1.8;
          color: var(--text-secondary);
        }

        /* ── Answers ─── */
        .results-answers {
          display: flex;
          flex-direction: column;
          gap: var(--space-5);
        }

        .results-answers__question {
          font-size: var(--font-sm);
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: var(--space-2);
        }

        .results-answers__answer {
          color: var(--text-secondary);
          line-height: 1.7;
        }

        /* ── Evidence Accordion ─── */
        .evidence-accordion {
          overflow: hidden;
        }

        .evidence-accordion__toggle {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-4) var(--space-6);
          background: none;
          border: none;
          color: var(--text-secondary);
          font-family: var(--font-family);
          font-size: var(--font-sm);
          cursor: pointer;
          transition: color var(--transition-fast);
        }

        .evidence-accordion__toggle:hover {
          color: var(--text-primary);
        }

        .evidence-accordion__body {
          padding: 0 var(--space-6) var(--space-6);
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .evidence-chunk {
          padding: var(--space-3) var(--space-4);
          background: rgba(255, 255, 255, 0.03);
          border-radius: var(--radius-sm);
          border-left: 3px solid var(--accent-solid);
        }

        .evidence-chunk__label {
          font-size: var(--font-xs);
          font-weight: 600;
          color: var(--accent-solid);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .evidence-chunk__text {
          margin-top: var(--space-1);
          font-size: var(--font-sm);
          color: var(--text-muted);
          line-height: 1.6;
        }
      `}</style>
    </div>
  );
}

/** Convert camelCase question keys to readable titles */
function formatQuestion(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}
