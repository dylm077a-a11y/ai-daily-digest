# AI玄学咨询助手（前后端一体版）

## 项目结构

```text
.
├── index.html            # 前端页面结构
├── styles.css            # 前端样式
├── script.js             # 前端交互与接口请求
├── server.ts             # Bun 后端服务入口
├── src/
│   └── analyze.ts        # mock 分析逻辑（后续替换真实 AI 的位置）
├── package.json          # 启动脚本
└── tsconfig.json         # TypeScript 配置
```

## 本地启动

1. 安装 Bun（如尚未安装）
2. 在项目目录运行：

```bash
bun run start
```

3. 打开浏览器访问：

```text
http://localhost:3000
```

## API 说明

### `POST /api/analyze`

请求体示例：

```json
{
  "gender": "女",
  "year": "1998",
  "month": "8",
  "day": "18",
  "hour": "午时（11:00-12:59）",
  "topic": "事业",
  "question": "最近考虑换工作，但担心节奏太快适应不了"
}
```

返回 JSON 字段固定为：

- `coreJudgement`
- `currentState`
- `riskWarning`
- `actionAdvice`
- `conclusion`

## 后续接入真实 AI 的改造点

只需要替换 `src/analyze.ts` 里的 `generateAnalysis` 函数内部实现。

当前默认调用 `generateMockAnalysis`，你后续可在该函数内接入 OpenAI、Gemini 或其他模型。
