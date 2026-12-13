import type { Metadata } from 'next'
import { loadLatestReleases } from '../../content/gitcode-release'
import { buildDownloadCards } from '../../content/releases'
import styles from './download.module.css'

export const dynamic = 'force-static'

export const metadata: Metadata = {
	title: '下载与使用',
	description: '下载 OhMyHomeWork 的 macOS（Apple Silicon）、Windows（x64）或 Android 版。这里也有 Mac 版的安装和设置步骤。',
}

const UNRELEASED = {
	macos: 'M 系列 Mac 的安装包还没发布。',
	windows: 'Windows x64 的安装包还没发布。',
	android: '这个版本暂时没有 Android 安装包。',
}

export default async function DownloadPage() {
	const releases = await loadLatestReleases()
	return (
		<div data-marketing="download">
			<header className={styles.hero}>
				<div className={`${styles.heading} frame`}>
					<p className="eyebrow">OhMyHomeWork</p>
					<h1>下载与使用</h1>
					<p className="hero-lead">按设备选安装包。如果你用的是 Mac，下面有安装和设置的步骤。</p>
				</div>
			</header>
			<div className={`${styles.content} frame`}>
				<div className={styles.platforms}>
					{buildDownloadCards(releases).map(({ id, label, download }, index) => (
						<article className={styles.platform} aria-labelledby={`platform-${id}`} key={id}>
							<p className="eyebrow">[ 0{index + 1} ]</p>
							<h2 id={`platform-${id}`}>{label}</h2>
							{download ? <>
								<p className={styles.status}>版本 {download.version}</p>
								<p>{download.details}</p>
								<a className={styles.downloadLink} href={download.url}>{download.label} <span aria-hidden="true">↗</span></a>
							</> : <>
								<p className={styles.status}>暂时不能下载</p>
								<p>{UNRELEASED[id]}</p>
							</>}
						</article>
					))}
				</div>
				<section className="section-band" id="pricing" aria-labelledby="pricing-title">
					<div className="band-heading">
						<h2 id="pricing-title">费用说明</h2>
					</div>
					<div className="band-copy">
						<p><strong>App 还没定价。</strong> 官网上的例题和讲解视频可以直接看，不用填 API Key。</p>
						<p>如果你想用 Mac 试用版识别题目、分析解法或生成视频讲解稿，需要先填模型服务商给你的 API Key。用这些功能时，服务商可能会按自己的规则收费。这笔费用和 App 定价是两回事。</p>
					</div>
				</section>
				<section className={`section-band ${styles.guide}`} aria-labelledby="get-started">
					<div className="band-heading">
						<p className="eyebrow">第一次使用</p>
						<h2 id="get-started">怎么用？</h2>
					</div>
					<div className="band-copy">
						<ol>
							<li><strong>装好 App。</strong></li>
							<li><strong>填好 API Key。</strong> 在 App 菜单里打开「模型设置」，选一个支持图片的模型，填入对应服务商的 API Key。</li>
							<li><strong>试一道题。</strong> 拍照或手动输入题目，核对题目没问题再开始分析。你可以看孩子可能卡在哪一步，也可以看解题步骤和讲解视频。</li>
						</ol>
					</div>
				</section>
				<a className="back-link" href="/#examples"><span aria-hidden="true">← </span>先看看例题</a>
			</div>
		</div>
	)
}
