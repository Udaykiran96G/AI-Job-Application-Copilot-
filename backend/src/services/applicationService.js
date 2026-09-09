import { embedSingle } from '../rag/embeddings.js';
import { searchChunks } from '../rag/vectorStore.js';
import { generateApplication as generateWithLLM } from '../rag/generator.js';
import logger from '../utils/logger.js';

/**
 * Full RAG pipeline: embed JD → search resume chunks → generate tailored content.
 * @param {string} resumeId
 * @param {string} jobDescription
 * @returns {Promise<object>} — structured application output from the LLM
 */
export async function generateApplication(resumeId, jobDescription) {
  logger.info('Starting RAG generation', {
    resumeId,
    jdLength: jobDescription.length,
  });

  // 1. Embed the job description
  const jdVector = await embedSingle(jobDescription);

  // 2. Retrieve most relevant resume chunks
  const chunks = await searchChunks(resumeId, jdVector);

  if (chunks.length === 0) {
    throw Object.assign(
      new Error('No resume data found for this resumeId. Please upload a resume first.'),
      { statusCode: 404 }
    );
  }

  logger.info('Retrieved evidence chunks', {
    resumeId,
    chunkCount: chunks.length,
    topScore: chunks[0]?.score,
  });

  // 3. Generate tailored application content
  const result = await generateWithLLM(jobDescription, chunks);

  return result;
}

/**
 * Computes a heuristic match score based on vector similarity.
 * This is a baseline similarity-based score, NOT a true hiring assessment.
 * @param {string} resumeId
 * @param {string} jobDescription
 * @returns {Promise<{score: number, label: string, topChunks: number}>}
 */
export async function getMatchScore(resumeId, jobDescription) {
  logger.info('Computing match score', { resumeId });

  // 1. Embed the job description
  const jdVector = await embedSingle(jobDescription);

  // 2. Retrieve top chunks
  const chunks = await searchChunks(resumeId, jdVector, 5);

  if (chunks.length === 0) {
    throw Object.assign(
      new Error('No resume data found for this resumeId.'),
      { statusCode: 404 }
    );
  }

  // 3. Average the cosine similarity scores (Qdrant returns 0–1 for cosine)
  const avgScore = chunks.reduce((sum, c) => sum + c.score, 0) / chunks.length;

  // Convert to 0–100 scale
  const score = Math.round(avgScore * 100);

  let label;
  if (score >= 80) label = 'Excellent Match';
  else if (score >= 60) label = 'Good Match';
  else if (score >= 40) label = 'Moderate Match';
  else label = 'Low Match';

  return {
    score,
    label,
    topChunks: chunks.length,
    disclaimer: 'This is a baseline heuristic based on semantic similarity, not a true hiring score.',
  };
}
