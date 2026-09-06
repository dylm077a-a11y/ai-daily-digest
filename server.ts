import { serve } from 'bun';
import { generateAnalysis, type AnalyzeRequest } from './src/analyze';

const PORT = Number(process.env.PORT || 3000);

const staticFiles = new Map<string, string>([
  ['/', './index.html'],
  ['/index.html', './index.html'],
  ['/styles.css', './styles.css'],
  ['/script.js', './script.js'],
]);

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function validatePayload(body: Partial<AnalyzeRequest>): string | null {
  if (!body.gender || !body.year || !body.month || !body.day || !body.topic || !body.question) {
    return '请完整填写所有必填项。';
  }
  if (body.question.trim().length < 8) {
    return '问题描述至少需要8个字。';
  }
  return null;
}

serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === '/api/analyze' && req.method === 'POST') {
      try {
        const body = (await req.json()) as Partial<AnalyzeRequest>;
        const error = validatePayload(body);

        if (error) {
          return json({ message: error }, 400);
        }

        const result = await generateAnalysis(body as AnalyzeRequest);
        return json(result);
      } catch {
        return json({ message: '请求格式错误，请检查输入。' }, 400);
      }
    }

    const file = staticFiles.get(url.pathname);
    if (file) {
      return new Response(Bun.file(file));
    }

    return new Response('Not Found', { status: 404 });
  },
});

console.log(`✅ 服务已启动：http://localhost:${PORT}`);
