const readJsonBody = async (req) => {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf-8');
  return raw ? JSON.parse(raw) : {};
};

const sendJson = (res, status, payload) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
};

const methodNotAllowed = (res, allowed) => {
  res.setHeader('Allow', allowed.join(', '));
  return sendJson(res, 405, { success: false, error: 'Method not allowed' });
};

const requireActionToken = (req, res) => {
  const expected = process.env.API_ACTION_TOKEN;
  if (!expected) {
    sendJson(res, 500, {
      success: false,
      error: 'API_ACTION_TOKEN 환경변수가 설정되지 않았습니다.',
    });
    return false;
  }

  const header = req.headers.authorization || '';
  const bearer = header.startsWith('Bearer ') ? header.slice(7) : null;
  const apiKey = req.headers['x-api-key'];
  const provided = bearer || apiKey;

  if (provided !== expected) {
    sendJson(res, 401, { success: false, error: 'Unauthorized' });
    return false;
  }

  return true;
};

const getBaseUrl = (req) => {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  return `${proto}://${host}`;
};

module.exports = {
  getBaseUrl,
  methodNotAllowed,
  readJsonBody,
  requireActionToken,
  sendJson,
};
