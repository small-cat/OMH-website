# 五年级正方形例题 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 用五年级正方形垂直题替换官网第一道数学例题，发布与题面一致的图、解法和讲解视频。

**Architecture:** 在 `localhost:2026` 生成一次分析和成片，审核后把文字和媒体放进现有静态网站。沿用 `Example`、`questionFigure`、例题卡和详情页，用与新题相符的 slug `square-perpendicular-lines`。

**Tech Stack:** OhMyHomeWork 本地服务、Next.js 静态导出、WebP、MP4、Playwright、FFmpeg。

**Spec:** `docs/superpowers/specs/2026-12-13-grade-five-square-example-design.md`

## Global Constraints

- 保留首页鸡兔同笼操作演示及物理、化学两题。
- 继续静态发布，不把官网接到本地服务，也不更改应用代码。
- 不提交本地题目记录、接口响应、渲染脚本或其他用户数据；只发布核对过的文案、示意图和成片。
- 保护工作区已有文案修改；不自动提交。

## Review Focus

- 本地服务分析成功但视频未就绪：保留旧网站素材，以 `ready` 和成片实际可解码作为替换前提。
- AI 分析使用了超出五年级的证明或错误的旋转对应：将文字、视频和图对照题意逐一核验。
- 新题的图没有随静态页面导出：无脚本直达时检查图可加载，图的替代文字描述 E、F、P。
- 新链接仍指向旧题或只换了文字未换视频：检查首卡链接、封面和视频使用同一新 slug，并原位播放。
- 替换误伤其他示例：检查三题顺序不变、原有物理和化学视频仍可播放，首页鸡兔演示测试通过。

---

### Task 1: 获取和核对应用产物

**Files:** 本地临时目录中的分析结果、成片和抽检帧；不写网站产品文件。

**Interfaces:** `POST /api/problems` 使用 `grade=5`、`subject=数学`、用户提供题面的纯文本。`GET /api/problems/{id}` 返回文字分析与生成状态；`GET /api/problems/{id}/video` 在 `video.state === 'ready'` 时给出 `videoUrl`。

- [ ] **提交一次题目**，如当前会话已经提交则复用返回的 `id`，不要重复创建记录。题面为「如图，在正方形 ABCD 中，点 E 在边 BC 上，点 F 在边 CD 上，且 BE = CF。连接 AE、BF，交于点 P。求证：AE ⟂ BF。」
- [ ] **核对文字分析**：年级为 5，学科为数学，点与线段对应正确，结论是 `AE ⟂ BF`；优先用绕中心转 90° 的五年级讲法，连起 `A → B`、`B → C`、`E → F`、`AE → BF`。若应用给出的证明正确但超出年级，用该题的应用分析作底稿，调整文字到可讲给五年级孩子的程度。成片不能与网页解法或图意冲突。
- [ ] **下载和核对成片**：状态为 `ready` 时下载至新临时目录，使用 `ffprobe` 验证 MP4 有有效视频流与正时长，抽查开头、推导、结尾的画面。若渲染失败或画面有误，不发布不一致的素材；记录具体阻碍。

### Task 2: 替换静态例题并验收

**Files:** 修改 `content/examples.ts`、`tests/examples.spec.ts`、`tests/home.spec.ts`；新增 `public/examples/square-perpendicular-lines.webp` 与 `.mp4`，确认旧名称无引用后移除 `public/examples/triangle-midsegment-proof.webp` 与 `.mp4`。

**Interfaces:** `EXAMPLES: readonly Example[]` 的第一个条目使用 `slug: 'square-perpendicular-lines'`、`number: '01'`、`subject: '数学'`、`grade: '五年级'`、`conclusion: 'AE ⟂ BF。'`、`questionFigure: true`。原来的首页链接、详情页和媒体命名约定自动使用新值。

- [ ] **先改测试并看它失败**：在 `tests/examples.spec.ts` 把数学用例更新为新 slug、`conclusion: 'AE ⟂ BF'`、`figure: /正方形.*E.*F.*P/`。例题卡顺序断言 `await expect(showcase.locator('a.showcase-copy').first()).toHaveAttribute('href', '/examples/square-perpendicular-lines/')`，无脚本数学详情断言 `article.getByRole('heading', { level: 1 })` 为「为什么 AE 和 BF 垂直？」并显示「五年级数学」。保留视频失败仍能读题及解法的用例。在 `tests/home.spec.ts` 更新数学详情路径。运行 `pnpm build && pnpm test:e2e tests/examples.spec.ts tests/home.spec.ts`，旧首卡链接或旧详情路径应使新断言失败。
- [ ] **更新例题**：改 `ExampleSlug` 与 `Example['grade']` 的联合类型，修改第一条数据，题目、给家长的提示和步骤与核对过的分析一致。添加示意图兼封面（1280×720 WebP），清楚标出 A、B、C、D、E、F、P；线段 AE、BF 必须实际相交于 P，BE 与 CF 按同一比例绘制。发布 Task 1 核对过的 MP4，不改渲染组件，也不保留指向已替换内容的旧路径。
- [ ] **重新验证**：运行 `pnpm typecheck && pnpm build && pnpm test:e2e && git diff --check`。应通过首页原位播放、详情直达与刷新、无脚本图文、视频失败时仍有解法、移动端布局和另两道题的现有用例。用 `git status --short` 检查没有写入非本任务的文件。
