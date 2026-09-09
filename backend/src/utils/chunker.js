import config from '../config/index.js';

/**
 * Normalizes whitespace: collapses runs of whitespace to single spaces,
 * trims leading/trailing whitespace.
 */
function normalizeWhitespace(text) {
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Splits text into overlapping chunks of roughly `chunkSize` characters
 * with `chunkOverlap` character overlap between consecutive chunks.
 *
 * @param {string} rawText — the full extracted text
 * @returns {string[]} — array of text chunks
 */
export function chunkText(rawText) {
  const { chunkSize, chunkOverlap } = config.chunking;
  const text = normalizeWhitespace(rawText);

  if (text.length <= chunkSize) {
    return [text];
  }

  const chunks = [];
  let start = 0;

  while (start < text.length) {
    let end = start + chunkSize;

    // Try to break at a sentence boundary (period followed by space)
    if (end < text.length) {
      const slice = text.slice(start, end);
      const lastPeriod = slice.lastIndexOf('. ');
      if (lastPeriod > chunkSize * 0.5) {
        end = start + lastPeriod + 2; // include the period and space
      }
    } else {
      end = text.length;
    }

    chunks.push(text.slice(start, end).trim());

    // Move forward by (end - start - overlap), but at least 1 char to avoid infinite loop
    const step = Math.max(end - start - chunkOverlap, 1);
    start += step;
  }

  return chunks;
}
