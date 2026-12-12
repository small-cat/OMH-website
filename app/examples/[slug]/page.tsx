import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EXAMPLES, getExample } from '../../../content/examples'

type PageProps = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
	return EXAMPLES.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const example = getExample((await params).slug)
	if (!example) notFound()
	return { title: example.title, description: example.prompt }
}

export default async function ExamplePage({ params }: PageProps) {
	const example = getExample((await params).slug)
	if (!example) notFound()
	return (
		<article className="example-detail frame">
			<header className="example-head">
				<p className="eyebrow">[ {example.number} / {example.grade}{example.subject} / 公开演示 ]</p>
				<h1>{example.title}</h1>
				<a className="back-link" href="/#examples"><span aria-hidden="true">← </span>返回全部例题</a>
			</header>
			<section className="example-section" aria-labelledby="question">
				<h2 id="question">题目</h2><p>{example.prompt}</p>
				{example.questionFigure && (
					<img className="example-figure" src={`/examples/${example.slug}.webp`} width={1280} height={720} alt={example.posterAlt} />
				)}
			</section>
			<section className="example-section" aria-labelledby="stuck">
				<h2 id="stuck">孩子可能卡在哪</h2><p>{example.stuck}</p>
				<h3>怎么讲</h3><p>{example.explanation}</p>
			</section>
			<section className="example-section" aria-labelledby="analysis">
				<h2 id="analysis">逐步分析</h2>
				<ol>{example.steps.map(step => <li key={step}>{step}</li>)}</ol>
				<p className="example-conclusion"><strong>{example.conclusion}</strong></p>
			</section>
			<section className="example-section" aria-labelledby="video">
				<h2 id="video">讲解视频</h2>
				<p id="video-description">无口播动画。视频中的关键推导也可以在上方「逐步分析」阅读。</p>
				<video
					controls playsInline preload="none" width={1280} height={720}
					src={`/examples/${example.slug}.mp4`} poster={`/examples/${example.slug}.webp`}
					aria-labelledby="video" aria-describedby="video-description"
				>
					当前浏览器无法播放视频，请查看上方的逐步分析。
				</video>
			</section>
		</article>
	)
}
