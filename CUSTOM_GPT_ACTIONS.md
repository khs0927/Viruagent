# Custom GPT Actions + Vercel

ViruAgent can run as Vercel serverless API routes so a Custom GPT can publish Tistory posts from natural-language requests.

## 1. Deploy to Vercel

Set these Vercel environment variables before production deploy:

```bash
OPENAI_API_KEY=sk-proj-...
API_ACTION_TOKEN=<long-random-token>
TISTORY_SESSION_BASE64=<base64 encoded data/session.json>
TISTORY_BLOG_NAME=<your tistory subdomain>
```

Optional:

```bash
UNSPLASH_ACCESS_KEY=<unsplash key>
DEFAULT_TISTORY_CATEGORY_ID=0
DEFAULT_POST_TONE=정보전달
OPENAI_MODEL=gpt-4o-mini
```

You can also use `TISTORY_COOKIE` or `TISTORY_SESSION_JSON` instead of `TISTORY_SESSION_BASE64`.

## 2. Get the Tistory session

Run the CLI locally and log in:

```bash
npm install
npm start
# then run /login inside ViruAgent
```

After login, encode the session for Vercel:

```bash
node -e "process.stdout.write(Buffer.from(require('fs').readFileSync('data/session.json')).toString('base64'))"
```

Put the printed value into `TISTORY_SESSION_BASE64`.

## 3. Import the Action into a Custom GPT

After Vercel deploy, open:

```text
https://<your-vercel-domain>/api/openapi
```

In the Custom GPT builder:

1. Open **Configure**.
2. Add an **Action**.
3. Import the OpenAPI schema from `/api/openapi`.
4. Set authentication to **API Key**.
5. Choose **Bearer** auth type.
6. Paste the same value used for `API_ACTION_TOKEN`.

Suggested GPT instruction:

```text
You are a Tistory publishing assistant. Use the ViruAgent actions for blog work.
For a natural Korean command, call runNaturalBlogCommand.
When the user provides a clear topic and publication mode, prefer createTistoryPost.
Do not publish unless the user explicitly asks to publish.
For drafts or review requests, use mode=preview or mode=draft.
```

## API endpoints

- `POST /api/command` accepts a natural-language command.
- `POST /api/post` accepts structured fields like `topic`, `mode`, `categoryName`, `visibility`.
- `GET /api/categories` lists Tistory categories.
- `GET /api/health` checks whether required environment variables exist.

All write/read blog endpoints require `Authorization: Bearer <API_ACTION_TOKEN>`.
