import { v4 as uuidv4 } from 'uuid';
import { parseFile } from '../parsers/index.js';
import { chunkText } from '../utils/chunker.js';
import { embedTexts } from '../rag/embeddings.js';
import { ensureCollection, upsertChunks } from '../rag/vectorStore.js';
import logger from '../utils/logger.js';

/**
 * Processes an uploaded resume: parse → chunk → embed → upsert to vector store.
 * @param {Buffer} fileBuffer
 * @param {string} mimetype
 * @param {string} filename
 * @returns {Promise<{resumeId: string, filename: string, chunkCount: number}>}
 */
export async function processResume(fileBuffer, mimetype, filename) {
  logger.info('Processing resume', { filename, mimetype });

  // 1. Extract text
  const text = await parseFile(fileBuffer, mimetype);
  logger.debug('Text extracted', { length: text.length });

  // 2. Chunk
  const chunks = chunkText(text);
  logger.info('Resume chunked', { chunkCount: chunks.length });

  // 3. Ensure Qdrant collection exists
  await ensureCollection();

  // 4. Generate embeddings for all chunks
  const vectors = await embedTexts(chunks);

  // 5. Upsert to vector store
  const resumeId = uuidv4();
  await upsertChunks(resumeId, chunks, vectors);

  logger.info('Resume processed successfully', {
    resumeId,
    filename,
    chunkCount: chunks.length,
  });

  return { resumeId, filename, chunkCount: chunks.length };
}
