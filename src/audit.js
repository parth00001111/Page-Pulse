const { validateUrl } = require('./urlValidator');
const { parseHtml } = require('./parser');

const DEFAULT_TIMEOUT_MS = 8000;

class AuditError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

async function auditUrl(rawUrl, { timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const validation = validateUrl(rawUrl);
  if (!validation.valid) {
    throw new AuditError(validation.reason, 400, 'INVALID_URL');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const startedAt = Date.now();
  let response;
  try {
    response = await fetch(validation.url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'URL-Audit-Tool/1.0 (+https://digitalheroesco.com)',
      },
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new AuditError(
        `Request timed out after ${timeoutMs}ms.`,
        408,
        'TIMEOUT'
      );
    }
    throw new AuditError(
      `Could not reach the URL: ${err.message}`,
      502,
      'FETCH_FAILED'
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const responseTimeMs = Date.now() - startedAt;
  const contentType = response.headers.get('content-type') || '';

  const baseReport = {
    url: validation.url,
    httpStatus: response.status,
    responseTimeMs,
    contentType,
  };

  if (!response.ok) {
    return {
      ...baseReport,
      title: null,
      metaDescription: null,
      h1Count: 0,
      totalImages: 0,
      imagesMissingAlt: 0,
      wordCount: 0,
      warning: `Page responded with HTTP ${response.status}.`,
    };
  }

  if (!contentType.includes('text/html')) {
    return {
      ...baseReport,
      title: null,
      metaDescription: null,
      h1Count: 0,
      totalImages: 0,
      imagesMissingAlt: 0,
      wordCount: 0,
      warning: `Response is not HTML (content-type: ${contentType || 'unknown'}). Skipped content parsing.`,
    };
  }

  const html = await response.text();
  const parsed = parseHtml(html);

  return { ...baseReport, ...parsed };
}

module.exports = { auditUrl, AuditError };