import 'dotenv/config';

const required = (key) => {
  const val = process.env[key];
  if (!val) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return val;
};

const optional = (key, fallback) => process.env[key] || fallback;

const config = Object.freeze({
  port: parseInt(optional('PORT', '3001'), 10),
  nodeEnv: optional('NODE_ENV', 'development'),
  logLevel: optional('LOG_LEVEL', 'info'),

  gemini: Object.freeze({
    apiKey: required('GEMINI_API_KEY'),
    embeddingModel: optional('GEMINI_EMBEDDING_MODEL', 'text-embedding-004'),
    generationModel: optional('GEMINI_GENERATION_MODEL', 'gemini-2.5-flash'),
  }),

  qdrant: Object.freeze({
    url: optional('QDRANT_URL', 'http://localhost:6333'),
    collection: optional('QDRANT_COLLECTION', 'resume_chunks'),
  }),

  s3: Object.freeze({
    bucket: optional('S3_BUCKET', ''),
    region: optional('AWS_REGION', 'us-east-1'),
  }),

  upload: Object.freeze({
    maxFileSize: 8 * 1024 * 1024, // 8 MB
    allowedMimeTypes: [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ],
  }),

  chunking: Object.freeze({
    chunkSize: 1400,
    chunkOverlap: 180,
  }),

  vector: Object.freeze({
    dimension: 768, // text-embedding-004 output dimension
    topK: 10,
  }),
});

export default config;
