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

const SYSTEM_PROMPT = `You are an expert career coach and resume writer. Your task is to help job seekers tailor their application materials to specific job descriptions.

CRITICAL RULES:
1. Use ONLY the evidence chunks provided below. Do NOT invent, fabricate, or hallucinate any employers, job titles, dates, skills, metrics, or achievements.
2. Every claim in your output must be directly supported by the evidence chunks.
3. If the evidence does not contain information relevant to a job requirement, acknowledge the gap honestly — do not fill it with made-up content.
4. Return your response as valid JSON only — no markdown fences, no extra text before or after the JSON.`;

/**
 * Builds the user prompt with evidence chunks and job description.
 */
function buildUserPrompt(jobDescription, evidenceChunks) {
  const evidenceBlock = evidenceChunks
    .map((chunk, i) => `[Evidence ${i + 1}]:\n${chunk.text}`)
    .join('\n\n');

  return `## Job Description
${jobDescription}

## Evidence Chunks from Candidate's Resume
${evidenceBlock}

## Instructions
Based on the evidence chunks above and the job description, generate the following as a single JSON object:

{
  "resumeBullets": ["<tailored resume bullet point 1>", "..."],
  "coverLetter": "<a tailored cover letter (3-4 paragraphs)>",
  "applicationAnswers": {
    "whyThisRole": "<answer>",
    "relevantExperience": "<answer>",
    "biggestAchievement": "<answer>"
  },
  "matchScore": <number 0-100>,
  "matchingSkills": ["<skill1>", "..."],
  "skillGaps": ["<skill1>", "..."],
  "evidenceUsed": [<indices of evidence chunks used, e.g. 1, 3, 5>]
}

Respond with ONLY the JSON object.`;
}

/**
 * Generates tailored application content using Gemini.
 * @param {string} jobDescription
 * @param {Array<{text: string, score: number}>} evidenceChunks
 * @returns {Promise<object>} — parsed JSON output
 */
export async function generateApplication(jobDescription, evidenceChunks) {
  const ai = getClient();

  logger.info('Generating application content', {
    evidenceCount: evidenceChunks.length,
    jobDescriptionLength: jobDescription.length,
  });

  const userPrompt = buildUserPrompt(jobDescription, evidenceChunks);

  const response = await ai.models.generateContent({
    model: config.gemini.generationModel,
    contents: userPrompt,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.4,
      topP: 0.9,
      maxOutputTokens: 4096,
    },
  });

  const rawText = response.text;

  // Strip markdown code fences if the model wraps the JSON
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    logger.info('Application content generated successfully', {
      matchScore: parsed.matchScore,
      bulletCount: parsed.resumeBullets?.length,
    });
    return parsed;
  } catch {
    logger.error('Failed to parse LLM response as JSON', {
      rawText: rawText.slice(0, 500),
    });
    throw Object.assign(
      new Error('AI response was not valid JSON. Please try again.'),
      { statusCode: 502 }
    );
  }
}
