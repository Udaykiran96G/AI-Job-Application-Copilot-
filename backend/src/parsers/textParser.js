/**
 * Decodes a plain-text buffer to a UTF-8 string.
 * @param {Buffer} buffer — raw TXT file bytes
 * @returns {Promise<string>} — decoded text
 */
export async function parseText(buffer) {
  return buffer.toString('utf-8');
}
