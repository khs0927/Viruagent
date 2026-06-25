const { sendJson } = require('./_lib/http');

module.exports = async (req, res) => {
  return sendJson(res, 200, {
    success: true,
    service: 'viruagent',
    env: {
      openai: Boolean(process.env.OPENAI_API_KEY),
      tistorySession: Boolean(process.env.TISTORY_SESSION_JSON || process.env.TISTORY_SESSION_BASE64 || process.env.TISTORY_COOKIE),
      actionToken: Boolean(process.env.API_ACTION_TOKEN),
    },
  });
};
