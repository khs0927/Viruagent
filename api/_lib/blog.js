const { generatePost, loadConfig, runAgent } = require('../../src/lib/ai');
const {
  getBlogName,
  getCategories,
  initBlog,
  publishPost,
  saveDraft,
  VISIBILITY,
} = require('../../src/lib/tistory');
const { readRecentPatterns, recordPublishedPattern } = require('../../src/lib/pattern-store');

const visibilityMap = {
  public: VISIBILITY.PUBLIC,
  private: VISIBILITY.PRIVATE,
  protected: VISIBILITY.PROTECTED,
  공개: VISIBILITY.PUBLIC,
  비공개: VISIBILITY.PRIVATE,
  보호: VISIBILITY.PROTECTED,
};

const resolveVisibility = (value, fallback = VISIBILITY.PUBLIC) => {
  if (value == null || value === '') return fallback;
  if (typeof value === 'number') return value;
  return visibilityMap[String(value).toLowerCase()] ?? visibilityMap[String(value)] ?? fallback;
};

const connectBlog = async () => {
  const blog = await initBlog();
  return { blog, connected: true };
};

const loadCategories = async () => {
  try {
    return await getCategories();
  } catch {
    return {};
  }
};

const resolveCategoryId = (categories, categoryName, categoryId) => {
  if (categoryId != null && categoryId !== '') return Number(categoryId) || 0;
  if (categoryName && categories[categoryName] !== undefined) return Number(categories[categoryName]) || 0;
  return Number(process.env.DEFAULT_TISTORY_CATEGORY_ID) || 0;
};

const resolveCategoryName = (categories, categoryId, categoryName) => {
  if (categoryName) return categoryName;
  const found = Object.entries(categories).find(([, id]) => Number(id) === Number(categoryId));
  return found ? found[0] : 'default';
};

const createPost = async ({
  topic,
  categoryName,
  categoryId,
  visibility,
  tone,
  model,
  mode = 'publish',
}) => {
  if (!topic) throw new Error('topic은 필수입니다.');

  await connectBlog();
  const config = loadConfig();
  const categories = await loadCategories();
  const category = resolveCategoryId(categories, categoryName, categoryId);
  const resolvedCategoryName = resolveCategoryName(categories, category, categoryName);
  const recentPatterns = readRecentPatterns({ category: resolvedCategoryName, limit: 5 });

  const post = await generatePost(topic, {
    model: model || process.env.OPENAI_MODEL || config.defaultModel,
    tone: tone || process.env.DEFAULT_POST_TONE || config.defaultTone,
    categoryName: resolvedCategoryName,
    recentPatterns,
  });

  if (mode === 'preview' || mode === 'dry-run') {
    return {
      success: true,
      mode: 'preview',
      blog: getBlogName(),
      title: post.title,
      tags: post.tags,
      content: post.content,
      thumbnailUrl: post.thumbnailUrl || null,
    };
  }

  if (mode === 'draft') {
    const result = await saveDraft({ title: post.title, content: post.content });
    return {
      success: true,
      mode: 'draft',
      blog: getBlogName(),
      title: post.title,
      tags: post.tags,
      sequence: result.draft?.sequence || null,
    };
  }

  const publishResult = await publishPost({
    title: post.title,
    content: post.content,
    visibility: resolveVisibility(visibility),
    category,
    tag: post.tags,
    thumbnail: post.thumbnailKage || null,
  });

  const url = publishResult.entryUrl || '';
  recordPublishedPattern({
    title: post.title,
    topic: post?._meta?.topic || topic,
    content: post.content,
    url,
    postId: publishResult?.post?.id || publishResult?.id || null,
    category: resolvedCategoryName,
    generationMeta: post?._meta || null,
  });

  return {
    success: true,
    mode: 'publish',
    blog: getBlogName(),
    title: post.title,
    tags: post.tags,
    url,
  };
};

const runNaturalCommand = async ({
  command,
  categoryName,
  categoryId,
  visibility,
  tone,
  model,
}) => {
  if (!command) throw new Error('command는 필수입니다.');

  let blogConnected = false;
  try {
    await connectBlog();
    blogConnected = true;
  } catch {}

  const config = loadConfig();
  const categories = blogConnected ? await loadCategories() : {};
  const category = resolveCategoryId(categories, categoryName, categoryId);
  const state = {
    blogConnected,
    draft: null,
    chatHistory: [],
    categories,
    category,
    visibility: resolveVisibility(visibility),
    model: model || process.env.OPENAI_MODEL || config.defaultModel,
    tone: tone || process.env.DEFAULT_POST_TONE || config.defaultTone,
    lastWebResearch: null,
  };
  const toolCalls = [];

  const reply = await runAgent(command, {
    state,
    publishPost,
    onToolCall: (name, args) => toolCalls.push({ name, args }),
    onToolResult: (name, result) => toolCalls.push({ name, result }),
  });

  return {
    success: true,
    blog: blogConnected ? getBlogName() : null,
    reply,
    draft: state.draft
      ? {
          title: state.draft.title,
          tags: state.draft.tags,
          content: state.draft.content,
          thumbnailUrl: state.draft.thumbnailUrl || null,
        }
      : null,
    toolCalls,
  };
};

module.exports = {
  createPost,
  loadCategories,
  runNaturalCommand,
};
