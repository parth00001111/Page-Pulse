const { auditUrl, AuditError } = require('./audit');

describe('auditUrl', () => {
  test('rejects invalid URL before attempting a fetch (failure case)', async () => {
    await expect(auditUrl('not-a-url')).rejects.toThrow(AuditError);
    await expect(auditUrl('not-a-url')).rejects.toMatchObject({
      statusCode: 400,
      code: 'INVALID_URL',
    });
  });

  test('rejects an empty string immediately', async () => {
    await expect(auditUrl('')).rejects.toMatchObject({ statusCode: 400 });
  });
});