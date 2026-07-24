const { validateUrl } = require('./urlValidator');

describe('validateUrl', () => {
  test('accepts a well-formed https URL (happy path)', () => {
    const result = validateUrl('https://example.com/page');
    expect(result.valid).toBe(true);
    expect(result.url).toBe('https://example.com/page');
  });

  test('rejects a malformed URL string (failure case 1)', () => {
    const result = validateUrl('not a url');
    expect(result.valid).toBe(false);
    expect(result.reason).toMatch(/malformed/i);
  });

  test('rejects non-http(s) protocols like ftp:// (failure case 2)', () => {
    const result = validateUrl('ftp://example.com/file');
    expect(result.valid).toBe(false);
    expect(result.reason).toMatch(/http and https/i);
  });

  test('rejects empty or non-string input', () => {
    expect(validateUrl('').valid).toBe(false);
    expect(validateUrl(null).valid).toBe(false);
    expect(validateUrl(undefined).valid).toBe(false);
  });
});