# OhMyHomeWork 官网开发与部署

这是独立的 Next.js 静态站。开发、构建和部署不需要 OhMyHomeWork 工作台仓库、题库或模型 API Key。需要 Node.js 22+ 和 pnpm 10+，命令均在本仓库根目录运行。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开 <http://127.0.0.1:2027>。类型检查和静态构建：

```sh
pnpm typecheck
pnpm build
```

静态预览需要 Python 3：`python3 scripts/serve-static.py out`。浏览器测试还需要本机 Chrome；先构建并停止手动启动的预览服务，再运行 `pnpm test:e2e`，测试会自行启动预览。

## 部署

**Vercel**：直接导入 Git 仓库，根目录使用仓库根目录，Framework Preset 选 Next.js。保留默认构建和输出设置；Vercel 会使用 `build` 脚本和 Next.js 的静态导出产物，无需添加 `vercel.json` 或环境变量。构建环境需要 Node.js 22+、pnpm 10+，并能访问下文的 GitCode API。

**其他静态托管**：只部署 `out/`。托管须支持目录下的 `index.html`（包括 `/download/` 和 `/examples/<slug>/`），未知路径以 HTTP 404 返回导出的 `404.html`，不要重写为首页。MP4 须支持字节范围请求（`206 Partial Content`），否则浏览器无法拖动进度。

## 更新演示素材与例题

- 首页演示的截图、视频和封面存放在 `public/demo/`，步骤说明在 `content/demo-steps.ts`。
- 公开例题的题目和讲解在 `content/examples.ts`，视频和封面在 `public/examples/`。

构建直接使用仓库中的 WebP 和 MP4，不重新生成素材。更新时，把审核过的成品放入相应目录并同步修改内容配置。官网仓库不包含工作台录制器或例题渲染工具。不要使用学生照片、真实题库、笔记或分享内容。

## 开放真实下载

每次生产构建从 [GitCode 最新发布 API](https://gitcode.com/api/v5/repos/EugeneWu/OhMyHomeWork-publication/releases/latest) 读取版本、桌面版和 Android 下载地址，以及桌面版的 SHA-256。构建环境须能访问 GitCode；访客浏览器不请求该 API。接口不可用、版本无效、桌面版附件缺失或其数据无效时构建失败，不部署本次产物。构建只检查元数据（包括 SHA-256 的格式），不下载或验证安装包文件；下载页不显示摘要。

- **macOS 与 Windows**：在 [GitCode 发行页](https://gitcode.com/EugeneWu/OhMyHomeWork-publication/releases/latest) 更新 `body` 中的版本和 `OhMyHomeWork-arm64.dmg`、`OhMyHomeWork-setup-x64.exe` 两个固定文件名的附件，再重建并部署 `out/`。不必手改官网版本。重新部署前，`latest` 链接可能已指向新版，而旧页面仍显示上次构建的版本。
- **发布验收**：官网链接不代表已完成签名、公证或安装验证。只公开通过发布验收的安装包，不要用 ad hoc 本地试用包替代公开附件。
- **Android**：同一发行页的 `OhMyHomeWork-arm64-v8a.apk` 附件会显示为「下载 APK」。附件缺失或下载地址无效时隐藏按钮，不影响桌面版下载。

发布前在无登录状态核对链接指向正确的平台、版本和分发渠道，再重建、检查 `/download/`，最后部署静态目录。
