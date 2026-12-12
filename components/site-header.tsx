export default function SiteHeader({ hasExamples = false, hasDownloads = false, hasFeatures = false }: { hasExamples?: boolean; hasDownloads?: boolean; hasFeatures?: boolean }) {
	return (
		<header className="site-header">
			<div className="frame">
				<a className="wordmark" href="/"><span aria-hidden="true" />OhMyHomeWork</a>
				<nav aria-label="主导航">
					{hasFeatures && <a href="/#features">功能</a>}
					{hasExamples && <a href="/#examples">例题</a>}
					{hasDownloads && <a href="/download/">下载与使用 <span aria-hidden="true">↗</span></a>}
				</nav>
			</div>
		</header>
	)
}
