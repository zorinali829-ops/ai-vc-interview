# VentureAI — 功能、架构与部署指南

> AI 模拟融资面试器 | Next.js 16 + React 19 + TypeScript + Tailwind CSS 4  
> 47 个源文件 · ~2600 行代码 · 9 个 AI 供应商 · 零环境变量部署

---

## 目录

- [架构总览](#架构总览)
- [目录结构](#目录结构)
- [数据层](#数据层)
- [状态层](#状态层)
- [面试生命周期状态机](#面试生命周期状态机)
- [组件树](#组件树)
- [核心功能](#核心功能)
- [支持的 AI 供应商](#支持的-ai-供应商)
- [部署方式](#部署方式)
  - [Vercel (推荐)](#方式-1vercel-推荐--零配置)
  - [Node.js 服务器](#方式-2nodejs-服务器)
  - [Docker](#方式-3docker)
  - [Cloudflare Pages](#方式-4cloudflare-pages--workers)
- [网络要求](#网络要求)
- [开发命令](#开发命令)

---

## 架构总览

```
                    Browser (Client)
                    ┌──────────────────────────────────────┐
                    │  /setup     /room       /report      │
                    │    │          │            │          │
                    │ SetupWizard InterviewRoom FeedbackReport │
                    │    │          │            │          │
                    │    └──────────┼────────────┘          │
                    │               │                       │
                    │              hooks/                   │
                    │    useInterview  useSpeechRecognition │
                    │    useAIChat     useMediaStream       │
                    │    useConversation                    │
                    │               │                       │
                    └───────────────│───────────────────────┘
                                    │ POST /api/interview
                    ┌───────────────▼───────────────────────┐
                    │       Next.js API Route (Server)      │
                    │       lib/ai-client.ts                │
                    │  ┌──────────────────────────────────┐ │
                    │  │ OpenAI Compat → Gemini → Anthropic│ │
                    │  │ (auto format conversion)          │ │
                    │  └──────────────────────────────────┘ │
                    └───────────────│───────────────────────┘
                                    │
                      ┌─────────────┼──────────────┐
                      ▼             ▼               ▼
                    OpenAI      Gemini          Claude
                    DeepSeek    (native)        (Anthropic)
                    Moonshot
                    智谱 GLM
                    通义千问
                    豆包
```

**核心设计**：纯浏览器端 UI + 单一 Next.js API Route 代理 AI 请求。API Key 从前端传入，服务端不存 Key。供应商格式差异由服务端自动转换。

---

## 目录结构

```
ai-vc-interview/
├── app/
│   ├── layout.tsx                          # 根布局 + Providers
│   ├── page.tsx                            # 入口重定向 / → /setup
│   ├── loading.tsx                         # 骨架屏
│   ├── error.tsx                           # 全局错误边界
│   ├── globals.css                         # Tailwind CSS 变量
│   ├── api/
│   │   └── interview/
│   │       └── route.ts                    # AI 代理 API (opening/chat/scoring)
│   └── (interview)/                        # 路由组 (不影响URL)
│       ├── setup/page.tsx                  # 配置页面
│       ├── room/page.tsx                   # 面试房间
│       └── report/page.tsx                 # 反馈报告
│
├── types/
│   └── index.ts                            # 13 个 TS 接口 (一行一处定义)
│
├── config/
│   ├── providers.ts                        # 9 个 AI 供应商预设
│   ├── personas.ts                         # 4 个投资人角色 + prompts
│   ├── scoring-dimensions.ts               # 6 维评分定义
│   └── interview.ts                        # 可调参数 (轮数/超时/重试)
│
├── lib/
│   ├── ai-client.ts                        # 3 种 API 格式适配
│   ├── scoring.ts                          # 加权分计算 + 容错解析
│   └── validation.ts                       # 客户端输入验证
│
├── hooks/
│   ├── useInterview.tsx                    # 核心状态机 (Context)
│   ├── useAIChat.ts                        # AI 调用 (指数退避重试)
│   ├── useSpeechRecognition.ts             # Web Speech API + 降级
│   ├── useMediaStream.ts                   # 摄像头/麦克风
│   ├── useConversation.ts                  # localStorage 对话持久化
│   └── useLocalStorage.ts                  # 泛型 localStorage
│
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx                    # 黑色背景壳 + 页面动画
│   │   └── Providers.tsx                   # Context Provider 包装
│   ├── setup/
│   │   ├── SetupWizard.tsx                 # 配置页面总成
│   │   ├── StartupDetailsForm.tsx          # 创业公司信息表单
│   │   ├── AIConfigForm.tsx                # 供应商选择 + API Key
│   │   ├── PersonaSelector.tsx             # 投资人角色卡片
│   │   └── StartButton.tsx                 # CTA 渐变按钮
│   ├── interview/
│   │   ├── InterviewRoom.tsx               # 面试房间总成
│   │   ├── VideoFeed.tsx                   # 摄像头画面
│   │   ├── QuestionOverlay.tsx             # AI 问题动画展示
│   │   ├── TranscriptPanel.tsx             # 对话记录滚动面板
│   │   ├── InterviewControls.tsx           # 麦克风 + 结束按钮
│   │   ├── ListeningIndicator.tsx          # 语音识别脉冲动画
│   │   ├── ThinkingIndicator.tsx           # AI 思考三点动画
│   │   ├── StatusBar.tsx                   # 阶段状态 badge
│   │   └── EndInterviewDialog.tsx          # 结束确认弹窗
│   ├── report/
│   │   ├── FeedbackReport.tsx              # 报告页总成
│   │   ├── ScoreCard.tsx                   # SVG 圆形分数 (0-100)
│   │   ├── DimensionBreakdown.tsx          # 6 维度进度条
│   │   ├── TranscriptReview.tsx            # 可折叠完整对话
│   │   └── ActionButton.tsx                # 新面试按钮
│   └── shared/
│       ├── LoadingSpinner.tsx
│       ├── ErrorDisplay.tsx
│       └── TypingText.tsx                  # 逐字显示动画
│
├── .env.local                              # AI_API_KEY / AI_BASE_URL (可选)
├── package.json
├── tsconfig.json
└── next.config.ts
```

---

## 数据层

### 类型定义 (`types/index.ts`)

```typescript
AIConfig         // provider + baseUrl + model + apiKey + headers
StartupDetails   // name + description + traction + industry
TranscriptItem   // speaker (user|ai|system) + text + time
InterviewState   // phase + transcript + exchangeCount + report + error
InterviewReport  // overallScore + verdict + dimensions[] + strengths[] + weaknesses[] + summary + recommendation
ScoringDimension // id + name + score + weight + feedback
PersonaDefinition // id + name + description + focusAreas[] + systemPrompt + openingPrompt + scoringPrompt
```

### 配置文件

| 文件 | 内容 |
|------|------|
| `config/providers.ts` | 9 个 AI 供应商预设：endpoint URL、模型列表、认证方式、格式转换标记 |
| `config/personas.ts` | 4 个投资人角色：YC Partner / Sequoia / DeepTech VC / Conservative。各有 `systemPrompt`、`openingPrompt`、`scoringPrompt` |
| `config/scoring-dimensions.ts` | 6 维评分：Clarity(0.2) / Market(0.2) / Traction(0.15) / Moat(0.15) / Team(0.15) / Narrative(0.15) |
| `config/interview.ts` | 可调参数：MAX_EXCHANGES=12、SILENCE_TIMEOUT=2.2s、AI_TIMEOUT=30s、MAX_RETRIES=2 |

### 核心库

| 文件 | 职责 |
|------|------|
| `lib/ai-client.ts` | 入口函数 `callAI()` → 按 `provider` 分发到 3 种格式适配器 |
| `lib/scoring.ts` | `computeWeightedScore()` → `getVerdict()` → `normalizeReport()` 容错解析 |
| `lib/validation.ts` | 客户端输入验证：startup 字段长度限制、URL 格式校验、API Key 非空检查 |

**AI 格式适配详情**：

| 供应商 | 认证 | 请求格式差异 | 响应解析 |
|--------|------|-------------|---------|
| OpenAI Compat (7个) | `Authorization: Bearer` | `{model, messages: [{role, content}]}` | `choices[0].message.content` |
| Google Gemini | `x-goog-api-key` header | `{contents: [{role, parts:[{text}]}], systemInstruction}` + role: user→model 映射 | `candidates[0].content.parts[0].text` |
| Anthropic Claude | `x-api-key` header + `anthropic-version` | `{model, max_tokens, messages: [{content:[{type:"text",text}]}], system}` | `content[].text` 拼接 |

---

## 状态层

### Hooks

| Hook | 职责 | 关键行为 |
|------|------|----------|
| `useInterview.tsx` | 核心状态机 (React Context) | 全应用共享 state；auto localStorage 持久化；Phase 状态转换 |
| `useAIChat.ts` | AI 调用 | `POST /api/interview`；`action` 字段分发 opening/chat/scoring；3 次指数退避重试 |
| `useSpeechRecognition.ts` | 语音转文字 | 封装 Web Speech API；ref 消除 onend 闭包陷阱；`isSupported: false` 降级通知 |
| `useMediaStream.ts` | 摄像头音频 | `getUserMedia` + 错误分类 (NotAllowedError/NotFoundError)；auto mount start |
| `useConversation.ts` | 对话持久化 | wrapper around `useLocalStorage`；key: `"ventureai-conversation"` |
| `useLocalStorage.ts` | 泛型 localStorate | `useState` + `useEffect` hydrate；safe JSON parse/stringify |

---

## 面试生命周期状态机

```
  ┌───────┐  startInterview()  ┌──────────┐ AI greeting ready ┌─────────────┐
  │ idle  │ ─────────────────→ │ opening  │ ────────────────→ │ in-progress │
  └───────┘                    └──────────┘                   └──────┬──────┘
       ▲                                                            │
       │                             12轮上限 / AI [END_INTERVIEW] / 手动结束
       │                                                            │
       │                  ┌──────────┐    AI closes      ┌─────────┘
       │   resetInterview()│ scoring │ ←────────────────┤ ending
       │   (New Interview) └────┬─────┘                  │
       │                        │ AI评分JSON              │
       │                  ┌─────▼──────┐                  │
       └──────────────────│ completed  │←─────────────────┘
                          └────────────┘
```

**状态转换触发条件**：

| 转换 | 触发 |
|------|------|
| idle → opening | 用户点击 "Start Fundraising Interview" |
| opening → in-progress | AI 开场问候 TypingText 动画完成 (1.5s) |
| in-progress → ending | 轮次达到 12 / AI 返回 `[END_INTERVIEW]` / 用户点击结束 |
| ending → scoring | AI 结束语显示完成 (2s) |
| scoring → completed | AI 评分 JSON 解析成功 |
| completed → idle | 用户点击 "New Interview" |
| any → error | 网络故障 / AI API 异常 |

**数据流**：

```
[SetupWizard] → useInterview.startInterview() → phase="opening"
                                                  → API: action="opening" → greeting
                                                  → TypingText → phase="in-progress"
用户语音 → useSpeechRecognition → silence 2.2s
  → useInterview.addTranscriptItem("user", text)
    → API: action="chat" → next question / [END_INTERVIEW]
    → 循环继续 or phase="ending"
用户点击结束 → useInterview.endInterview()
  → phase="ending" → closing remark
  → phase="scoring" → API: action="scoring" → report JSON
  → phase="completed" → [FeedbackReport]
```

---

## 组件树

```
AppShell (black bg + AnimatePresence page transitions)
  │
  ├── [/setup] SetupWizard
  │     ├── StartupDetailsForm (name, description, traction, industry)
  │     ├── AIConfigForm (provider dropdown, apiKey, endpoint, model selector)
  │     ├── PersonaSelector (4 persona cards grid)
  │     └── StartButton (gradient CTA)
  │
  ├── [/room] InterviewRoom
  │     ├── StatusBar (phase badge + Q&A 计数 0/12)
  │     ├── VideoFeed (webcam, auto-play, fallback 头像占位)
  │     ├── QuestionOverlay (Framer Motion 文字动画)
  │     ├── ThinkingIndicator (三点脉冲动画)
  │     ├── ListeningIndicator (呼吸动画红点 + 实时转写文字)
  │     ├── InterviewControls (麦克风开关 + 挂断)
  │     ├── TranscriptPanel (滚动对话记录 + 自动滚底)
  │     ├── EndInterviewDialog (确认弹窗)
  │     └── [降级] TextInput (语音不支持时显示文字输入框 + 发送按钮)
  │
  └── [/report] FeedbackReport
        ├── ScoreCard (SVG circle 渐变填充 0→score, color-coded)
        ├── DimensionBreakdown (6 条进度条 + AI 逐项评语)
        ├── Strengths / Weaknesses (双栏)
        ├── Summary + Investment Verdict (引用格式)
        ├── TranscriptReview (可折叠 Q&A 对)
        └── ActionButton (New Interview + Share)
```

---

## 核心功能

### 1. 语音或文字面试
- Chrome: Web Speech API 实时转写，≥8 词 + 2.2s 静默后自动发送
- Firefox/Safari: 自动降级为文字输入，Enter / Send 按钮提交

### 2. 4 个投资人角色
- **YC Partner**: 增长指标、用户留存、分发策略
- **Sequoia Capital**: 市场规模、创始人质量、护城河
- **DeepTech VC**: 技术壁垒、工程深度、专利、研究
- **Conservative Investor**: 收入、CAC/LTV、烧钱率、单位经济

### 3. AI 追问引擎
- 每次基于上一轮回答深度追问
- 前 12 轮保持完整上下文
- AI 输出 `[END_INTERVIEW]` 令牌自动结束

### 4. 6 维评分报告
- SVG 圆形动画分数 (0-100) + 颜色编码 (红→黄→青→绿)
- 6 维度加权进度条 + AI 逐项评语
- 优缺点清单 + 段评总结 + VC 口吻投资建议

### 5. 9 供应商适配
- 前端下拉选单切换，自动填入 Base URL + 模型
- 后端自动转换 Gemini/Anthropic 格式
- API Key 客户端输入，服务端代理转发

### 6. 刷新持久化
- `useInterview` Context 自动写入 localStorage
- 面试中途 F5/关闭浏览器 → 重开恢复进度
- completed 后自动清除

---

## 支持的 AI 供应商

| # | 供应商 | 格式 | 认证 | 国内直连 |
|---|--------|------|------|----------|
| 1 | OpenAI | OpenAI Compatible | Bearer Token | 需代理 |
| 2 | Google Gemini | Gemini 原生 | x-goog-api-key | 需代理 |
| 3 | Anthropic Claude | Anthropic Messages | x-api-key | 需代理 |
| 4 | DeepSeek | OpenAI Compatible | Bearer Token | ✓ 直连 |
| 5 | Moonshot (Kimi) | OpenAI Compatible | Bearer Token | ✓ 直连 |
| 6 | 智谱 GLM | OpenAI Compatible | Bearer Token | ✓ 直连 |
| 7 | 通义千问 DashScope | OpenAI Compatible | Bearer Token | ✓ 直连 |
| 8 | 豆包 (火山引擎) | OpenAI Compatible | Bearer Token | ✓ 直连 |
| 9 | Custom | OpenAI Compatible | Bearer Token | 取决于 URL |

---

## 部署方式

### 方式 1：Vercel (推荐 — 零配置)

```bash
# 安装 Vercel CLI
npm i -g vercel

# 在项目目录部署
cd ai-vc-interview
vercel
```

或 GitHub + Vercel Dashboard：
1. Push 到 GitHub 仓库
2. Vercel Dashboard → Import Project → 选仓库
3. Framework 自动识别 Next.js → Deploy

**无需配置环境变量** —— 用户在前端输入自己的 API Key，由 API Route 代理转发。

---

### 方式 2：Node.js 服务器

```bash
cd ai-vc-interview
npm run build
npm start        # 默认 :3000
PORT=8080 npm start
```

**PM2 守护**：

```bash
npm i -g pm2
pm2 start npm --name "ventureai" -- start
pm2 save
pm2 startup
```

**Nginx 反向代理**：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

### 方式 3：Docker

新建 `Dockerfile`：

```dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
```

在 `next.config.ts` 开启 standalone 输出：

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
};

export default nextConfig;
```

构建和运行：

```bash
docker build -t ventureai .
docker run -p 3000:3000 ventureai
```

---

### 方式 4：Cloudflare Pages / Workers

1. Cloudflare Dashboard → Workers & Pages → Create → Pages
2. Connect Git 仓库
3. Build command: `npm run build`
4. Output directory: `.next`
5. Deploy

---

## 网络要求

| 流向 | 目标 | 说明 |
|------|------|------|
| 浏览器 → 部署服务器 | 你的域名 | Next.js 静态资源 + API Route |
| 服务器 → AI 供应商 | API endpoint | 取决于用户选的供应商 |
| 浏览器 → Web Speech API | 本地 Chrome | 不需要网络 (或直接用文字输入替代) |

> **注意**：API Route 运行在服务器端，对 AI 供应商的出站请求从服务器发出。
> - 服务器在国内 → DeepSeek / 智谱 / 通义千问 / 豆包 直连
> - 服务器在国外 → OpenAI / Gemini / Anthropic 直连
> - 反之需配 HTTP 代理

---

## 开发命令

```bash
npm run dev       # 启动开发服务器 (localhost:3000)
npm run build     # 生产构建
npm start         # 启动生产服务器
npm run lint      # ESLint 检查
npx tsc --noEmit  # TypeScript 类型检查
```

### 本地开发配置

编辑 `.env.local`（可选，用户也可在前端输入 Key）：

```env
AI_API_KEY=sk-your-key-here
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
```