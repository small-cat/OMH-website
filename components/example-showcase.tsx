import type { Example } from '../content/examples'

export default function ExampleShowcase({ examples }: { examples: readonly Example[] }) {
	return (
		<section className="showcase frame" id="examples" aria-labelledby="examples-title">
			<div className="showcase-heading">
				<div className="band-heading">
					<p className="eyebrow">[ 02 / SHOWCASE ]</p>
					<h2 id="examples-title">精选例题</h2>
				</div>
				<p>数学、物理、化学各有一道例题。可以直接播放讲解，也可以打开题目看每一步怎么算、怎么证。</p>
			</div>
			{examples.map(example => (
				<article key={example.slug} className="showcase-entry">
					<video
						className="showcase-video" controls playsInline preload="none" width={1280} height={720}
						src={`/examples/${example.slug}.mp4`} poster={`/examples/${example.slug}.webp`}
						aria-labelledby={`showcase-${example.slug}`}
					>
						当前浏览器无法播放视频，可打开详情阅读解析。
					</video>
					<a className="showcase-copy" href={`/examples/${example.slug}/`}>
						<p className="eyebrow">{example.number} / {example.grade}{example.subject}</p>
						<h3 id={`showcase-${example.slug}`}>{example.title}</h3>
						<p>{example.preview}</p>
						<span className="showcase-action">看题目与解析 <span aria-hidden="true">↗</span></span>
					</a>
				</article>
			))}
		</section>
	)
}
