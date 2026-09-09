import { parsePdf } from './pdfParser.js';
import { parseDocx } from './docxParser.js';
import { parseText } from './textParser.js';

const PARSERS = {
  'application/pdf': parsePdf,
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': parseDocx,
  'text/plain': parseText,
};

/**
 * Selects the correct parser based on MIME type and extracts text.
 * @param {Buffer} buffer — raw file bytes
 * @param {string} mimetype — file MIME type
 * @returns {Promise<string>} — extracted text
 */
export async function parseFile(buffer, mimetype) {
  const parser = PARSERS[mimetype];
  if (!parser) {
    throw Object.assign(
      new Error(`Unsupported file type: ${mimetype}`),
      { statusCode: 400 }
    );
  }
  const text = await parser(buffer);
  if (!text || text.trim().length === 0) {
    throw Object.assign(
      new Error('Could not extract any text from the uploaded file.'),
      { statusCode: 400 }
    );
  }
  return text;
}
