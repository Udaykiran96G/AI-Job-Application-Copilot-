import express from 'express';
import cors from 'cors';
import config from './config/index.js';
import logger from './utils/logger.js';
import errorHandler from './middleware/errorHandler.js';
import resumeRoutes from './routes/resumeRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import healthRoutes from './routes/healthRoutes.js';

const app = express();

// ── Global middleware ───────────────────────────────
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// ── Routes ──────────────────────────────────────────
app.use('/api', healthRoutes);
app.use('/api', resumeRoutes);
app.use('/api', applicationRoutes);

// ── 404 catch-all ───────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// ── Centralized error handler ───────────────────────
app.use(errorHandler);

// ── Start server ────────────────────────────────────
app.listen(config.port, () => {
  logger.info('Server started', {
    port: config.port,
    env: config.nodeEnv,
    embeddingModel: config.gemini.embeddingModel,
    generationModel: config.gemini.generationModel,
    qdrantUrl: config.qdrant.url,
  });
});

export default app;
