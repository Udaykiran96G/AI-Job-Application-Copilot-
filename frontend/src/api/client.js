const BASE_URL = '/api';

/**
 * Fetch wrapper with error handling.
 */
async function request(url, options = {}) {
  const res = await fetch(`${BASE_URL}${url}`, {
    headers: {
      ...(options.body && !(options.body instanceof FormData)
        ? { 'Content-Type': 'application/json' }
        : {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message =
      data?.message || data?.error || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

/**
 * Upload a resume file.
 * @param {File} file
 * @returns {Promise<{resumeId: string, filename: string, chunkCount: number}>}
 */
export async function uploadResume(file) {
  const formData = new FormData();
  formData.append('resume', file);

  return request('/upload-resume', {
    method: 'POST',
    body: formData,
  });
}

/**
 * Generate tailored application content.
 * @param {string} resumeId
 * @param {string} jobDescription
 * @returns {Promise<object>}
 */
export async function generateApplication(resumeId, jobDescription) {
  return request('/generate-application', {
    method: 'POST',
    body: JSON.stringify({ resumeId, jobDescription }),
  });
}

/**
 * Get a heuristic match score.
 * @param {string} resumeId
 * @param {string} jobDescription
 * @returns {Promise<{score: number, label: string}>}
 */
export async function getMatchScore(resumeId, jobDescription) {
  const params = new URLSearchParams({ resumeId, jobDescription });
  return request(`/match-score?${params.toString()}`);
}
