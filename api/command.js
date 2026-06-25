const { readJsonBody, methodNotAllowed, requireActionToken, sendJson } = require('./_lib/http');
const { runNaturalCommand } = require('./_lib/blog');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  if (!requireActionToken(req, res)) return;

  try {
    const body = await readJsonBody(req);
    const result = await runNaturalCommand(body);
    return sendJson(res, 200, result);
  } catch (e) {
    return sendJson(res, 400, { success: false, error: e.message });
  }
};
