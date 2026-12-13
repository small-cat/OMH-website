import type { Example } from '../content/examples'

export default function ExampleShowcase({ examples }: { examples: readonly Example[] }) {
	return (
		<section className="showcase frame" id="examples" aria-labelledby="examples-title">
			<div className="showcase-heading">
				<div className="band-heading">
					<h2 id="examples-title">样题演示</h2>
				</div>
				<p>数学、物理、化学各有一道题。可以直接看视频，也可以点开题目，一步一步看解法。</p>
			</div>
			{examples.map(example => (
				<article key={example.slug} className="showcase-entry">
					<video
						className="showcase-video" controls playsInline preload="none" width={1280} height={720}
						src={`/examples/${example.slug}.mp4`} poster={`/examples/${example.slug}.webp`}
						aria-labelledby={`showcase-${example.slug}`}
					>
						浏览器不支持播放这段视频，可以点开题目看文字讲解。
					</video>
					<a className="showcase-copy" href={`/examples/${example.slug}/`}>
						<p className="eyebrow">{example.number} / {example.grade}{example.subject}</p>
						<h3 id={`showcase-${example.slug}`}>{example.title}</h3>
						<p>{example.preview}</p>
						<span className="showcase-action">看题目和解法 <span aria-hidden="true">↗</span></span>
					</a>
				</article>
			))}
		</section>
	)
}
