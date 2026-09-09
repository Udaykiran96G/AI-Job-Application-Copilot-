import { z } from 'zod';
import {
  generateApplication,
  getMatchScore,
} from '../services/applicationService.js';
import logger from '../utils/logger.js';

const generateSchema = z.object({
  resumeId: z.string().uuid('resumeId must be a valid UUID'),
  jobDescription: z
    .string()
    .min(50, 'Job description must be at least 50 characters')
    .max(15000, 'Job description must not exceed 15,000 characters'),
});

const matchScoreSchema = z.object({
  resumeId: z.string().uuid('resumeId must be a valid UUID'),
  jobDescription: z
    .string()
    .min(50, 'Job description must be at least 50 characters')
    .max(15000, 'Job description must not exceed 15,000 characters'),
});

/**
 * POST /api/generate-application
 * Validates body, runs RAG pipeline, returns tailored application content.
 */
export async function generateApplicationHandler(req, res, next) {
  try {
    const { resumeId, jobDescription } = generateSchema.parse(req.body);

    const result = await generateApplication(resumeId, jobDescription);

    return res.status(200).json(result);
  } catch (err) {
    logger.error('Generate application failed', { message: err.message });
    next(err);
  }
}

/**
 * GET /api/match-score
 * Validates query params, returns a heuristic similarity-based match score.
 */
export async function matchScoreHandler(req, res, next) {
  try {
    const { resumeId, jobDescription } = matchScoreSchema.parse(req.query);

    const result = await getMatchScore(resumeId, jobDescription);

    return res.status(200).json(result);
  } catch (err) {
    logger.error('Match score failed', { message: err.message });
    next(err);
  }
}
