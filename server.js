const express = require('express');
const cors = require('cors');
const path = require('path');
const { auditUrl, AuditError } = require('./src/audit');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/audit', async (req, res) => {
  const { url } = req.body || {};

  try {
    const report = await auditUrl(url);
    return res.status(200).json({ success: true, report });
  } catch (err) {
    if (err instanceof AuditError) {
      return res.status(err.statusCode).json({
        success: false,
        error: { code: err.code, message: err.message },
      });
    }

    console.error('Unexpected audit error:', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Something went wrong while auditing the URL.' },
    });
  }
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use((req, res) => {
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found.' } });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Unexpected server error.' } });
});

app.listen(PORT, () => {
  console.log(`URL Audit Tool running on http://localhost:${PORT}`);
});

module.exports = app;