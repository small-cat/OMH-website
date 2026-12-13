import DemoSteps from '../components/demo-steps'
import ExampleShowcase from '../components/example-showcase'
import { EXAMPLES } from '../content/examples'
import styles from './home.module.css'

const features = [
	{
		number: '01', title: '看看这题还能怎么讲', image: '/demo/03-stuck.webp',
		lead: '先看看同年级的孩子容易在哪一步出错。',
		body: '拍照或输入题目，App 会按年级给出可能的卡点和分步讲解视频。问清孩子是哪一步没想通，再把那一步标记下来。',
	},
	{
		number: '02', title: '出一份同类题练习', image: '/demo/10-paper.webp',
		lead: '哪一步还没弄懂，就找类似的题再练练。',
		body: '回看标记过的地方和当时的题目，选好要练的内容，就能出一份练习卷。学生卷和答案可以分开下载，都是 A4 大小的 PDF，核对后就能打印。',
	},
]

export default function HomePage() {
	return (
		<div data-marketing="home">
			<div className={styles.intro}>
				<section className={`${styles.hero} frame`} aria-labelledby="hero-title">
					<p className={styles.kicker}>给家长的作业辅导工具</p>
					<h1 id="hero-title">作业不会辅导，孩子习题不会做，<br /><em>试试 OhMyHomeWork</em></h1>
					<p className={styles.scope}>小学至初中数学 <span>·</span> 初二至初三物理 <span>·</span> 初三化学</p>
					<div className={styles.actions}>
						<a className={styles.primary} href="#demo">看操作演示 <span aria-hidden="true">↓</span></a>
						<a className={styles.secondary} href="#features">看看能做什么 <span aria-hidden="true">↓</span></a>
					</div>
				</section>
				<section className={`${styles.demo} frame`} id="demo" aria-labelledby="demo-title">
					<DemoSteps />
				</section>
			</div>
			<section className={`${styles.features} frame`} id="features" aria-labelledby="features-title">
				<div className={styles.sectionHeading}>
					<p className={styles.kicker}>功能</p>
					<h2 id="features-title">陪孩子做题时，能帮上什么忙？</h2>
				</div>
				<div className={styles.featureGrid}>
					{features.map(feature => (
						<article key={feature.number} className={styles.card}>
							<div className={styles.cardCopy}>
								<p className={styles.kicker}>{feature.number} / {feature.number === '01' ? '讲题' : '练习'}</p>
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
				<h2 id="start-title">想拿一道题试试？</h2>
				<p>下载页能查到哪些设备可以安装，也有 Mac 版的上手步骤。</p>
				<a className={styles.primary} href="/download/">查看下载与使用 <span aria-hidden="true">↗</span></a>
			</section>
		</div>
	)
}
