import { processResume } from '../services/resumeService.js';
import logger from '../utils/logger.js';

/**
 * POST /api/upload-resume
 * Handles multipart file upload, processes the resume through the RAG pipeline.
 */
export async function uploadResume(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded',
        message: 'Please upload a PDF, DOCX, or TXT file.',
      });
    }

    const { buffer, mimetype, originalname } = req.file;

    const result = await processResume(buffer, mimetype, originalname);

    return res.status(200).json(result);
  } catch (err) {
    logger.error('Resume upload failed', { message: err.message });
    next(err);
  }
}
