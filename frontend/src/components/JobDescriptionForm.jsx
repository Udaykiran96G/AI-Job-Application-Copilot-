import { useState } from 'react';

export default function JobDescriptionForm({ onSubmit, loading }) {
  const [jobDescription, setJobDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (jobDescription.trim().length >= 50) {
      onSubmit(jobDescription.trim());
    }
  };

  const charCount = jobDescription.length;
  const isValid = charCount >= 50;

  return (
    <form className="jd-form animate-fade-in-up delay-2" onSubmit={handleSubmit}>
      <div className="jd-form__header">
        <label className="label" htmlFor="job-description-input">
          Target Job Description
        </label>
        <span className={`jd-form__counter ${isValid ? 'jd-form__counter--valid' : ''}`}>
          {charCount} / 50 min
        </span>
      </div>

      <textarea
        id="job-description-input"
        className="textarea"
        value={jobDescription}
        onChange={(e) => setJobDescription(e.target.value)}
        placeholder="Paste the full job description here — include the role title, responsibilities, qualifications, and any skills mentioned…"
        rows={8}
        disabled={loading}
      />

      <button
        type="submit"
        className="btn btn-primary btn-lg jd-form__submit"
        disabled={!isValid || loading}
        id="generate-button"
      >
        {loading ? (
          <>
            <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }}></span>
            Generating — this may take 15–30 seconds…
          </>
        ) : (
          <>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            Generate Tailored Application
          </>
        )}
      </button>

      <style>{`
        .jd-form {
          width: 100%;
        }

        .jd-form__header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: var(--space-2);
        }

        .jd-form__counter {
          font-size: var(--font-xs);
          color: var(--text-muted);
          transition: color var(--transition-fast);
        }

        .jd-form__counter--valid {
          color: var(--success);
        }

        .jd-form__submit {
          margin-top: var(--space-4);
          width: 100%;
        }
      `}</style>
    </form>
  );
}
