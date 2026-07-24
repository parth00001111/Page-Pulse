/**
 * Validates that a string is a well-formed, fetchable http(s) URL.
 * If the user omits the protocol (e.g. "www.google.com"), we assume https://
 * since that's what almost every modern site supports and it matches user intent.
 */
function validateUrl(input) {
  if (!input || typeof input !== 'string') {
    return { valid: false, reason: 'URL is required and must be a string.' };
  }

  let trimmed = input.trim();

  // If no protocol is given, assume https:// (common user behavior)
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch (err) {
    return { valid: false, reason: 'URL is malformed.' };
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return { valid: false, reason: 'Only http and https URLs are supported.' };
  }

  if (!parsed.hostname || !parsed.hostname.includes('.')) {
    return { valid: false, reason: 'URL is missing a valid hostname.' };
  }

  return { valid: true, url: parsed.toString() };
}

module.exports = { validateUrl };