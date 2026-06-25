const { methodNotAllowed, requireActionToken, sendJson } = require('./_lib/http');
const { getBlogName, initBlog } = require('../src/lib/tistory');
const { loadCategories } = require('./_lib/blog');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
  if (!requireActionToken(req, res)) return;

  try {
    await initBlog();
    const categories = await loadCategories();
    return sendJson(res, 200, {
      success: true,
      blog: getBlogName(),
      categories: Object.entries(categories).map(([name, id]) => ({ name, id })),
    });
  } catch (e) {
    return sendJson(res, 400, { success: false, error: e.message });
  }
};
