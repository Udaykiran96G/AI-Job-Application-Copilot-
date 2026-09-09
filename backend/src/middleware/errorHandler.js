import { ZodError } from 'zod';
import logger from '../utils/logger.js';

/**
 * Centralized Express error-handling middleware.
 * Zod validation errors → 400
 * Multer file-size errors → 413
 * Everything else → 500
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  // ── Zod validation error ──────────────────────────
  if (err instanceof ZodError) {
    logger.warn('Validation error', { issues: err.issues });
    return res.status(400).json({
      error: 'Validation Error',
      details: err.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      })),
    });
  }

  // ── Multer file-size error ────────────────────────
  if (err.code === 'LIMIT_FILE_SIZE') {
    logger.warn('File too large', { limit: '8MB' });
    return res.status(413).json({
      error: 'File Too Large',
      message: 'Uploaded file exceeds the 8 MB limit.',
    });
  }

  // ── Multer invalid file type ──────────────────────
  if (err.code === 'INVALID_FILE_TYPE') {
    logger.warn('Invalid file type', { message: err.message });
    return res.status(400).json({
      error: 'Invalid File Type',
      message: err.message,
    });
  }

  // ── Known operational errors with a status code ───
  if (err.statusCode && err.statusCode < 500) {
    logger.warn(err.message, { statusCode: err.statusCode });
    return res.status(err.statusCode).json({
      error: err.message,
    });
  }

  // ── Unexpected errors → 500 ───────────────────────
  logger.error('Unhandled server error', {
    message: err.message,
    stack: err.stack,
  });

  return res.status(500).json({
    error: 'Internal Server Error',
    message:
      process.env.NODE_ENV === 'production'
        ? 'An unexpected error occurred.'
        : err.message,
  });
};

export default errorHandler;
