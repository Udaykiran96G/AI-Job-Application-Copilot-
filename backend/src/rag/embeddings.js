import { GoogleGenAI } from '@google/genai';
import config from '../config/index.js';
import logger from '../utils/logger.js';

let client = null;

function getClient() {
  if (!client) {
    client = new GoogleGenAI({ apiKey: config.gemini.apiKey });
  }
  return client;
}

/**
 * Generates embedding vectors for one or more texts.
 * @param {string|string[]} texts — a single string or array of strings
 * @returns {Promise<number[][]>} — array of embedding vectors
 */
export async function embedTexts(texts) {
  const ai = getClient();
  const input = Array.isArray(texts) ? texts : [texts];

  logger.debug('Generating embeddings', { count: input.length });

  const response = await ai.models.embedContent({
    model: config.gemini.embeddingModel,
    contents: input,
  });

  // The SDK returns { embeddings: [{ values: number[] }, ...] }
  const vectors = response.embeddings.map((e) => e.values);

  logger.debug('Embeddings generated', {
    count: vectors.length,
    dimension: vectors[0]?.length,
  });

  return vectors;
}

/**
 * Generates an embedding for a single text.
 * @param {string} text
 * @returns {Promise<number[]>}
 */
export async function embedSingle(text) {
  const vectors = await embedTexts(text);
  return vectors[0];
}
