import DemoSteps from '../components/demo-steps'
import ExampleShowcase from '../components/example-showcase'
import { EXAMPLES } from '../content/examples'
import styles from './home.module.css'

const features = [
	{
		number: '01', title: '卡点分析与分步讲解视频', image: '/demo/03-stuck.webp',
		lead: '知道孩子卡在哪，才知道怎么换个讲法。',
		body: '拍照或输入题目，按年级查看常见卡点和讲法，再用分步视频把关键一步讲清楚。软件给出可能的卡点，家长可以标记孩子这次实际遇到的那一个。',
	},
	{
		number: '02', title: '薄弱点回顾与专项模拟卷', image: '/demo/10-paper.webp',
		lead: '把今天卡过的地方，变成下次要练的题。',
		body: '回看标记过的卡点与原题，选定练习范围生成专项模拟卷。学生卷与参考答案可分别导出为 A4 PDF，核对后再打印。',
	},
]

export default function HomePage() {
	return (
		<div data-marketing="home">
			<div className={styles.intro}>
				<section className={`${styles.hero} frame`} aria-labelledby="hero-title">
					<p className={styles.kicker}>给家长的作业辅导工具</p>
					<h1 id="hero-title">先弄清孩子卡在哪，<br /><em>再帮他把这一类题练会。</em></h1>
					<p className={styles.lead}>用一道题，找到可以换个讲法的那一步，再把实际卡点变成有针对性的练习。</p>
					<p className={styles.scope}>小学至初中数学 <span>·</span> 初二至初三物理 <span>·</span> 初三化学</p>
					<div className={styles.actions}>
						<a className={styles.primary} href="#demo">看一次完整演示 <span aria-hidden="true">↓</span></a>
						<a className={styles.secondary} href="#features">了解两项功能 <span aria-hidden="true">↓</span></a>
					</div>
				</section>
				<section className={`${styles.demo} frame`} id="demo" aria-labelledby="demo-title">
					<DemoSteps />
				</section>
			</div>
			<section className={`${styles.features} frame`} id="features" aria-labelledby="features-title">
				<div className={styles.sectionHeading}>
					<p className={styles.kicker}>两项主要功能</p>
					<h2 id="features-title">先把这道题讲懂，再练同一类题</h2>
				</div>
				<div className={styles.featureGrid}>
					{features.map(feature => (
						<article key={feature.number} className={styles.card}>
							<div className={styles.cardCopy}>
								<p className={styles.kicker}>{feature.number} / {feature.number === '01' ? '讲懂' : '练会'}</p>
								<h3>{feature.title}</h3>
								<p className={styles.cardLead}>{feature.lead}</p>
								<p>{feature.body}</p>
							</div>
							<div className={styles.cardArt}>
								{/* The adjacent copy explains the screenshot without relying on its small UI text. */}
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img src={feature.image} alt="" width={864} height={524} loading="lazy" decoding="async" />
							</div>
						</article>
					))}
				</div>
			</section>
			<ExampleShowcase examples={EXAMPLES} />
			<section className={`${styles.start} frame`} aria-labelledby="start-title">
				<h2 id="start-title">从你手边的一道题开始</h2>
				<p>看看你的设备是否已开放下载，以及安装后怎么分析第一道题。</p>
				<a className={styles.primary} href="/download/">查看下载与使用 <span aria-hidden="true">↗</span></a>
			</section>
		</div>
	)
}
