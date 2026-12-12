import type { Metadata } from 'next'
import { loadLatestDesktopReleases } from '../../content/gitcode-release'
import { buildDownloadCards } from '../../content/releases'
import styles from './download.module.css'

export const dynamic = 'force-static'

export const metadata: Metadata = {
	title: '下载与使用',
	description: '下载 OhMyHomeWork 的 macOS（Apple Silicon）和 Windows（x64）安装包，查看 Android 发布状态及如何开始使用。',
}

const UNRELEASED = {
	macos: '目前没有可用的 Apple Silicon（M 系列）DMG。',
	windows: '目前没有可用的 Windows x64 安装包。',
	android: '开发工具已能在开发机上启动；Android 离线渲染尚未验证，也没有可公开分发的 APK。',
}

export default async function DownloadPage() {
	const releases = await loadLatestDesktopReleases()
	return (
		<div data-marketing="download">
			<header className={styles.hero}>
				<div className={`${styles.heading} frame`}>
					<p className="eyebrow">[ 04 / DOWNLOAD ]</p>
					<h1>下载与使用</h1>
					<p className="hero-lead">下载 macOS 或 Windows 安装包，也可以先看公开例题。</p>
				</div>
			</header>
			<div className={`${styles.content} frame`}>
				<div className={styles.platforms}>
					{buildDownloadCards(releases).map(({ id, label, download }, index) => (
						<article className={styles.platform} aria-labelledby={`platform-${id}`} key={id}>
							<p className="eyebrow">[ 0{index + 1} / PLATFORM ]</p>
							<h2 id={`platform-${id}`}>{label}</h2>
							{download ? <>
								<p className={styles.status}>版本 {download.version}</p>
								<p>{download.details}</p>
								<a className={styles.downloadLink} href={download.url}>{download.label} <span aria-hidden="true">↗</span></a>
							</> : <>
								<p className={styles.status}>尚未开放下载</p>
								<p>{UNRELEASED[id]}</p>
							</>}
						</article>
					))}
				</div>
				<section className="section-band" id="pricing" aria-labelledby="pricing-title">
					<div className="band-heading">
						<p className="eyebrow">[ PRICING ]</p>
						<h2 id="pricing-title">费用说明</h2>
					</div>
					<div className="band-copy">
						<p><strong>App 尚未定价。</strong> 官网例题和讲解视频都可以直接看，无需 API Key。</p>
						<p>macOS 试用版的模型功能需要填写模型服务商提供的 API Key。识别题目、分析解法或生成视频讲解稿时，模型服务商可能收费。费用按服务商的规则收取，与 App 定价无关。</p>
					</div>
				</section>
				<section className={`section-band ${styles.guide}`} aria-labelledby="get-started">
					<div className="band-heading">
						<p className="eyebrow">[ QUICK START / macOS ]</p>
						<h2 id="get-started">拿到安装包后，怎么用？</h2>
					</div>
					<div className="band-copy">
						<ol>
							<li><strong>安装。</strong> 打开下载的 Apple Silicon DMG，将 OhMyHomeWork 拖到「应用程序」。不需要另外安装渲染工具。</li>
							<li><strong>配置模型。</strong> 从 App 菜单进入「模型设置」，选择支持图片的模型，填入该服务商的 API Key。</li>
							<li><strong>录入第一道题。</strong> 拍照或输入题目文字，确认题意后再开始分析，查看卡点、解题步骤和讲解视频。</li>
						</ol>
						<p>尚未配置模型时，可运行菜单中的「离线渲染自检」，用固定示例检查渲染环境，不会分析新题。</p>
					</div>
				</section>
				<a className="back-link" href="/#examples"><span aria-hidden="true">← </span>先看公开例题</a>
			</div>
		</div>
	)
}
