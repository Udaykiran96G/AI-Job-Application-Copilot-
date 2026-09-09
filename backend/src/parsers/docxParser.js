import mammoth from 'mammoth';

/**
 * Extracts raw text from a DOCX buffer.
 * @param {Buffer} buffer — raw DOCX file bytes
 * @returns {Promise<string>} — extracted text
 */
export async function parseDocx(buffer) {
  const result = await mammoth.extractRawText({ buffer });
  return result.value || '';
}
