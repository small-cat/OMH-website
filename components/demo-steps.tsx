'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_STEPS } from '../content/demo-steps'
import styles from './demo-steps.module.css'

const STEP_INTERVAL = 3_000
const STEP_COUNT = DEMO_STEPS.length
type Direction = -1 | 1
type Slide = { index: number; from?: number; direction: Direction }

function pauseOnDetach(video: HTMLVideoElement | null) {
	if (video) return () => video.pause()
}

export default function DemoSteps() {
	const panel = useRef<HTMLDivElement>(null)
	const [slide, setSlide] = useState<Slide>({ index: 0, direction: 1 })
	const [reducedMotion, setReducedMotion] = useState<boolean | null>(null)
	const [visible, setVisible] = useState(false)
	const [hovered, setHovered] = useState(false)
	const [keyboardFocused, setKeyboardFocused] = useState(false)
	const [lessonPlaying, setLessonPlaying] = useState(false)
	const rotating = reducedMotion === false && visible && !hovered && !keyboardFocused && !lessonPlaying
	const { index, from, direction } = slide
	const frames = from === undefined ? [index] : [from, index]
	const ready = reducedMotion !== null

	useEffect(() => {
		const element = panel.current
		if (!element) return
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
		const syncMotion = () => {
			setReducedMotion(motion.matches)
			if (motion.matches) setSlide(current => current.from === undefined ? current : { ...current, from: undefined })
		}
		let inView = false
		const syncVisibility = () => setVisible(inView && document.visibilityState === 'visible')
		const observer = new IntersectionObserver(([entry]) => {
			inView = entry.intersectionRatio >= 0.25
			syncVisibility()
		}, { threshold: 0.25 })
		observer.observe(element)
		syncMotion()
		motion.addEventListener('change', syncMotion)
		document.addEventListener('visibilitychange', syncVisibility)
		return () => {
			observer.disconnect()
			motion.removeEventListener('change', syncMotion)
			document.removeEventListener('visibilitychange', syncVisibility)
		}
	}, [])

	useEffect(() => {
		if (!rotating) return
		const timer = window.setTimeout(() => setSlide(current => ({
			index: (current.index + 1) % STEP_COUNT,
			from: current.index,
			direction: 1,
		})), STEP_INTERVAL)
		return () => window.clearTimeout(timer)
	}, [index, rotating])

	function select(direction: Direction) {
		setLessonPlaying(false)
		setSlide(current => {
			const next = current.index + direction
			if (next < 0 || next >= STEP_COUNT) return current
			return { index: next, from: reducedMotion ? undefined : current.index, direction }
		})
	}

	return (
		<>
			<div className={styles.panel} ref={panel}
				onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }}
				onPointerLeave={event => { if (event.pointerType === 'mouse') setHovered(false) }}
				onFocus={event => setKeyboardFocused(event.target.matches(':focus-visible'))}
				onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocused(false) }}>
				<header className={styles.header}>
					<p>操作演示 <span aria-hidden="true">·</span> 初一数学</p>
					<h2 id="demo-title">鸡兔同笼问题</h2>
				</header>
				<div className={styles.viewport} data-backward={direction === -1 || undefined}
					aria-live={rotating ? 'off' : 'polite'} aria-atomic="true">
					{frames.map(frame => {
						const step = DEMO_STEPS[frame]
						const exiting = frame !== index
						return (
							<div key={step.id} className={styles.layout} inert={exiting} aria-hidden={exiting || undefined}
								data-slide={from === undefined ? undefined : exiting ? 'out' : 'in'}
								onAnimationEnd={exiting ? undefined : () => setSlide(current => current === slide ? { ...current, from: undefined } : current)}>
								<div className={styles.description}>
									<p className={styles.count}>第 {frame + 1} / {STEP_COUNT} 步</p>
									<h3>{step.title}</h3>
									<p>{step.text}</p>
								</div>
								<div className={styles.stage}>
									{'video' in step ? (
										<video src={step.video} poster={`/demo/${step.id}.webp`} controls={!exiting} playsInline preload="none"
											width={1280} height={720} aria-label="鸡兔同笼的讲解动画"
											ref={exiting ? undefined : pauseOnDetach}
											onPlay={exiting ? undefined : () => setLessonPlaying(true)}
											onPause={() => setLessonPlaying(false)} onEnded={() => setLessonPlaying(false)}
											onError={() => setLessonPlaying(false)}>
											浏览器不支持播放这段视频，可以看这一步的文字讲解。
										</video>
									) : (
										// eslint-disable-next-line @next/next/no-img-element
										<img src={`/demo/${step.id}.webp`} alt={step.imageAlt} decoding="async" />
									)}
								</div>
							</div>
						)
					})}
				</div>
				<div className={styles.arrows} role="group" aria-label="切换演示步骤" data-demo-controls hidden={!ready}>
					<button className={styles.arrow} type="button" aria-label="上一步" aria-disabled={index === 0}
						onClick={() => select(-1)}>
						<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 5-7 7 7 7" /></svg>
					</button>
					<button className={styles.arrow} type="button" aria-label="下一步" aria-disabled={index === STEP_COUNT - 1}
						onClick={() => select(1)}>
						<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 5 7 7-7 7" /></svg>
					</button>
				</div>
			</div>
			<p className={styles.note}>这是事先做好的演示，不会实时分析题目或生成练习卷。</p>
			<noscript>
				<style>{'#demo [data-demo-controls] { display: none; }'}</style>
				<ol className={styles.transcript} aria-label="全部演示步骤">
					{DEMO_STEPS.map(({ id, title, text }) => <li key={id}><strong>{title}</strong>：{text}</li>)}
				</ol>
			</noscript>
		</>
	)
}
