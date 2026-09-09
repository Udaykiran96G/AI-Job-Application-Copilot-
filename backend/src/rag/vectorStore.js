import { QdrantClient } from '@qdrant/js-client-rest';
import { v4 as uuidv4 } from 'uuid';
import config from '../config/index.js';
import logger from '../utils/logger.js';

let client = null;

function getClient() {
  if (!client) {
    client = new QdrantClient({ url: config.qdrant.url });
  }
  return client;
}

/**
 * Ensures the Qdrant collection exists; creates it if missing.
 */
export async function ensureCollection() {
  const qdrant = getClient();
  const { collection } = config.qdrant;

  try {
    const collections = await qdrant.getCollections();
    const exists = collections.collections.some((c) => c.name === collection);

    if (!exists) {
      logger.info('Creating Qdrant collection', {
        collection,
        dimension: config.vector.dimension,
      });

      await qdrant.createCollection(collection, {
        vectors: {
          size: config.vector.dimension,
          distance: 'Cosine',
        },
      });

      logger.info('Qdrant collection created', { collection });
    } else {
      logger.debug('Qdrant collection already exists', { collection });
    }
  } catch (err) {
    logger.error('Failed to ensure Qdrant collection', {
      message: err.message,
    });
    throw err;
  }
}

/**
 * Upserts chunk vectors into Qdrant with resumeId in the payload.
 * @param {string} resumeId
 * @param {string[]} chunks — text chunks
 * @param {number[][]} vectors — embedding vectors (same order as chunks)
 */
export async function upsertChunks(resumeId, chunks, vectors) {
  const qdrant = getClient();

  const points = chunks.map((text, i) => ({
    id: uuidv4(),
    vector: vectors[i],
    payload: {
      resumeId,
      text,
      chunkIndex: i,
    },
  }));

  await qdrant.upsert(config.qdrant.collection, {
    wait: true,
    points,
  });

  logger.info('Upserted chunks to Qdrant', {
    resumeId,
    count: points.length,
  });
}

/**
 * Searches for the most relevant chunks for a given resumeId.
 * @param {string} resumeId
 * @param {number[]} queryVector — embedding of the query (job description)
 * @param {number} [topK] — number of results to return
 * @returns {Promise<Array<{text: string, score: number, chunkIndex: number}>>}
 */
export async function searchChunks(resumeId, queryVector, topK) {
  const qdrant = getClient();
  const limit = topK || config.vector.topK;

  const results = await qdrant.search(config.qdrant.collection, {
    vector: queryVector,
    limit,
    filter: {
      must: [
        {
          key: 'resumeId',
          match: { value: resumeId },
        },
      ],
    },
    with_payload: true,
  });

  return results.map((r) => ({
    text: r.payload.text,
    score: r.score,
    chunkIndex: r.payload.chunkIndex,
  }));
}
