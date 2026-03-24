import process from 'node:process';
import { spawn } from 'node:child_process';

const PORT = Number(process.env.PORT || '3210');
const HOST = '127.0.0.1';

const PAGE_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>公众号 → 小红书改写工具</title>
  <style>
    :root { color-scheme: light; --bg:#f7f7f8; --card:#fff; --text:#1f2328; --muted:#616b75; --line:#e6e8eb; --brand:#111; }
    * { box-sizing: border-box; }
    body { margin:0; padding:24px; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"PingFang SC","Noto Sans CJK SC",sans-serif; background:var(--bg); color:var(--text); }
    .wrap { max-width:980px; margin:0 auto; display:grid; gap:16px; }
    .card { background:var(--card); border:1px solid var(--line); border-radius:12px; padding:16px; }
    h1 { margin:0 0 8px; font-size:22px; }
    p.tip { margin:0; color:var(--muted); font-size:14px; }
    label { display:block; font-size:14px; margin-bottom:8px; color:var(--muted); }
    input,textarea,button { width:100%; border:1px solid var(--line); border-radius:8px; font-size:14px; }
    input,textarea { padding:10px 12px; background:#fff; }
    textarea { min-height:280px; resize:vertical; line-height:1.65; }
    .row { display:grid; gap:12px; grid-template-columns:1fr 1fr; }
    button { border:0; background:var(--brand); color:#fff; cursor:pointer; padding:12px; font-weight:600; }
    button:disabled { opacity:.55; cursor:not-allowed; }
    .status { min-height:20px; color:var(--muted); font-size:13px; }
    .result-block { margin-top:14px; }
    .result-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:8px; }
    h2 { margin:0; font-size:16px; }
    .copy-btn { width:auto; border:1px solid var(--line); background:#fff; color:var(--text); padding:6px 10px; font-size:12px; }
    .content { border:1px dashed var(--line); border-radius:8px; padding:10px; white-space:pre-wrap; line-height:1.7; background:#fcfcfd; }
    @media (max-width:800px) { body{padding:12px;} .row{grid-template-columns:1fr;} }
  </style>
</head>
<body>
  <main class="wrap">
    <section class="card">
      <h1>公众号 → 小红书改写工具</h1>
      <p class="tip">本地网页 EXE：粘贴文章，点击生成，直接复制发布。建议输入 1200-1500 字公众号原文。</p>
    </section>

    <section class="card">
      <div class="row">
        <div>
          <label for="apiKey">Gemini API Key</label>
          <input id="apiKey" type="password" placeholder="粘贴你的 Gemini API Key" />
        </div>
        <div>
          <label for="model">模型</label>
          <input id="model" value="gemini-2.0-flash" />
        </div>
      </div>
      <div style="margin-top:12px;">
        <label for="inputText">公众号文章</label>
        <textarea id="inputText" placeholder="把公众号文章粘贴到这里..."></textarea>
      </div>
      <div style="margin-top:12px;"><button id="generateBtn">生成小红书内容</button></div>
      <div id="status" class="status"></div>
    </section>

    <section id="resultCard" class="card" style="display:none;">
      <div class="result-block"><div class="result-head"><h2>标题（3个）</h2><button class="copy-btn" data-copy="titles">复制</button></div><div id="titles" class="content"></div></div>
      <div class="result-block"><div class="result-head"><h2>正文（600-900字）</h2><button class="copy-btn" data-copy="body">复制</button></div><div id="body" class="content"></div></div>
      <div class="result-block"><div class="result-head"><h2>结尾引导</h2><button class="copy-btn" data-copy="cta">复制</button></div><div id="cta" class="content"></div></div>
      <div class="result-block"><div class="result-head"><h2>封面文案（10字以内）</h2><button class="copy-btn" data-copy="cover">复制</button></div><div id="cover" class="content"></div></div>
    </section>
  </main>
  <script>
    const promptTemplate = (article) => `你是顶级中文内容操盘手。请将下面一篇公众号文章，改写成适合小红书发布的内容。\n\n【必须满足】\n1) 给出 3 个标题：要有点击欲，偏冲突/情绪/反常识。\n2) 正文 600-900 字：\n   - 分成多个短段，每段不超过 3 行\n   - 开头 3 行必须是钩子\n   - 增强情绪表达、观点强度\n   - 删除废话和铺垫\n   - 保留原文核心逻辑\n   - 强化对比结构，至少出现 2 处“有人…但有人…”或同类对照\n3) 结尾引导：自然引导评论或私信，不要硬广。\n4) 封面文案：10字以内。\n5) 语气像真人，偏直接，有“点醒感”，目标读者是 25-35 岁打工人。\n\n【输出格式】\n只输出 JSON，不要解释，不要 markdown 代码块，字段必须完整：\n{\n  "titles": ["", "", ""],\n  "body": "",\n  "cta": "",\n  "cover": ""\n}\n\n【待改写文章】\n${article}`;

    const el = {
      apiKey: document.getElementById('apiKey'), model: document.getElementById('model'), inputText: document.getElementById('inputText'),
      generateBtn: document.getElementById('generateBtn'), status: document.getElementById('status'), resultCard: document.getElementById('resultCard'),
      titles: document.getElementById('titles'), body: document.getElementById('body'), cta: document.getElementById('cta'), cover: document.getElementById('cover')
    };

    const countChinese = (text) => (text.match(/[\u3400-\u9FFF]/g) || []).length;
    const normalizeResponseText = (text) => ((text.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1] || text).trim());
    const setStatus = (text, err = false) => { el.status.style.color = err ? '#d93025' : '#616b75'; el.status.textContent = text; };
    const formatTitles = (titles) => titles.map((t, i) => `${i + 1}. ${t}`).join('\n');

    async function generate() {
      const apiKey = el.apiKey.value.trim();
      const model = el.model.value.trim() || 'gemini-2.0-flash';
      const article = el.inputText.value.trim();
      if (!apiKey) return setStatus('请先填写 Gemini API Key。', true);
      if (!article) return setStatus('请先粘贴公众号文章。', true);

      const chars = countChinese(article);
      setStatus(chars < 1200 || chars > 1500 ? `提示：当前中文字符约 ${chars}，建议 1200-1500 字。仍可继续生成。` : `输入字数检查通过（约 ${chars} 字），正在生成...`);
      el.generateBtn.disabled = true;

      try {
        const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ generationConfig: { temperature: 0.85, topP: 0.95, responseMimeType: 'application/json' }, contents: [{ role: 'user', parts: [{ text: promptTemplate(article) }] }] })
        });

        if (!resp.ok) throw new Error(`API 请求失败（${resp.status}）：${await resp.text()}`);
        const data = await resp.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!raw) throw new Error('模型返回为空，请稍后重试。');

        const parsed = JSON.parse(normalizeResponseText(raw));
        if (!Array.isArray(parsed.titles) || parsed.titles.length !== 3) throw new Error('返回格式错误：titles 必须是长度为 3 的数组。');

        el.titles.textContent = formatTitles(parsed.titles.map(String));
        el.body.textContent = String(parsed.body || '').trim();
        el.cta.textContent = String(parsed.cta || '').trim();
        el.cover.textContent = String(parsed.cover || '').trim();
        el.resultCard.style.display = 'block';
        setStatus('生成完成，可逐项复制。');
      } catch (e) {
        setStatus(e.message || '生成失败，请检查网络或 Key。', true);
      } finally {
        el.generateBtn.disabled = false;
      }
    }

    async function copyByKey(key) {
      const text = (el[key]?.textContent || '').trim();
      if (!text) return setStatus('当前内容为空，先生成再复制。', true);
      try { await navigator.clipboard.writeText(text); setStatus('已复制到剪贴板。'); }
      catch { setStatus('复制失败，请手动复制。', true); }
    }

    el.generateBtn.addEventListener('click', generate);
    document.querySelectorAll('.copy-btn').forEach((btn) => btn.addEventListener('click', () => copyByKey(btn.getAttribute('data-copy'))));
  </script>
</body>
</html>`;

function openBrowser(url: string): void {
  const platform = process.platform;
  if (platform === 'win32') {
    spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
    return;
  }
  if (platform === 'darwin') {
    spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    return;
  }
  spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
}

const server = Bun.serve({
  hostname: HOST,
  port: PORT,
  fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/health') {
      return new Response('ok');
    }
    return new Response(PAGE_HTML, {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  },
});

const appUrl = `http://${HOST}:${server.port}`;
console.log(`✅ 小红书改写工具已启动: ${appUrl}`);
console.log('按 Ctrl+C 退出');

if (process.env.NO_OPEN !== '1') {
  openBrowser(appUrl);
}
