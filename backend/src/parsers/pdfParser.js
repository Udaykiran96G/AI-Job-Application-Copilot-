import pdfParse from 'pdf-parse';

/**
 * Extracts text content from a PDF buffer.
 * @param {Buffer} buffer — raw PDF file bytes
 * @returns {Promise<string>} — extracted text
 */
export async function parsePdf(buffer) {
  const result = await pdfParse(buffer);
  return result.text || '';
}
