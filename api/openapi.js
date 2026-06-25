const { getBaseUrl, sendJson } = require('./_lib/http');

const schema = (baseUrl) => ({
  openapi: '3.1.0',
  info: {
    title: 'ViruAgent Tistory Actions',
    version: '1.0.0',
    description: 'Custom GPT에서 티스토리 블로그 글 생성, 임시저장, 발행을 호출하기 위한 API입니다.',
  },
  servers: [{ url: baseUrl }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'API_ACTION_TOKEN',
      },
    },
    schemas: {
      CommandRequest: {
        type: 'object',
        properties: {
          command: {
            type: 'string',
            description: '자연어 명령입니다. 예: "AI 에이전트 최신 동향으로 글 써서 공개 발행해줘"',
          },
          categoryName: { type: 'string', description: '티스토리 카테고리 이름' },
          categoryId: { type: 'integer', description: '티스토리 카테고리 ID' },
          visibility: {
            oneOf: [{ type: 'string', enum: ['public', 'private', 'protected', '공개', '비공개', '보호'] }, { type: 'integer' }],
            description: '공개 설정입니다. public/공개=20, protected/보호=15, private/비공개=0',
          },
          tone: { type: 'string', description: '글의 말투 또는 톤' },
          model: { type: 'string', description: 'OpenAI 모델명' },
        },
        required: ['command'],
      },
      PostRequest: {
        type: 'object',
        properties: {
          topic: { type: 'string', description: '작성할 글 주제' },
          mode: {
            type: 'string',
            enum: ['preview', 'dry-run', 'draft', 'publish'],
            default: 'publish',
            description: 'preview/dry-run은 발행하지 않고 본문을 반환, draft는 임시저장, publish는 발행합니다.',
          },
          categoryName: { type: 'string', description: '티스토리 카테고리 이름' },
          categoryId: { type: 'integer', description: '티스토리 카테고리 ID' },
          visibility: {
            oneOf: [{ type: 'string', enum: ['public', 'private', 'protected', '공개', '비공개', '보호'] }, { type: 'integer' }],
            description: '공개 설정입니다.',
          },
          tone: { type: 'string', description: '글의 말투 또는 톤' },
          model: { type: 'string', description: 'OpenAI 모델명' },
        },
        required: ['topic'],
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/api/command': {
      post: {
        operationId: 'runNaturalBlogCommand',
        summary: '자연어 명령으로 티스토리 블로그 작업 실행',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CommandRequest' },
            },
          },
        },
        responses: {
          200: { description: '명령 실행 결과' },
          400: { description: '요청 오류 또는 실행 실패' },
          401: { description: '인증 실패' },
        },
      },
    },
    '/api/post': {
      post: {
        operationId: 'createTistoryPost',
        summary: '구조화된 파라미터로 티스토리 글 생성/임시저장/발행',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PostRequest' },
            },
          },
        },
        responses: {
          200: { description: '글 생성, 임시저장 또는 발행 결과' },
          400: { description: '요청 오류 또는 실행 실패' },
          401: { description: '인증 실패' },
        },
      },
    },
    '/api/categories': {
      get: {
        operationId: 'listTistoryCategories',
        summary: '티스토리 카테고리 목록 조회',
        responses: {
          200: { description: '카테고리 목록' },
          401: { description: '인증 실패' },
        },
      },
    },
  },
});

module.exports = async (req, res) => {
  return sendJson(res, 200, schema(getBaseUrl(req)));
};
