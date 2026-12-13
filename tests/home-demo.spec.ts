import { expect, test } from '@playwright/test'

const steps = [
	['导入题目', '01-import'], ['核对题目', '02-confirm'], ['看看容易错在哪', '03-stuck'],
	['跟着视频讲一遍', '04-video'], ['出一份同类题练习', '10-paper'], ['预览 A4 试卷', '12-a4'],
] as const
const features = ['看看这题还能怎么讲', '出一份同类题练习']

test('首页先展示可切换的图文演示，再展示功能和例题', async ({ page }) => {
	await page.goto('/')
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^作业不会辅导，孩子习题不会做，\s*试试 OhMyHomeWork$/)
	await page.getByRole('link', { name: '看操作演示' }).click()
	await expect(page).toHaveURL(/#demo$/)
	await expect(page.getByRole('heading', { name: '鸡兔同笼问题', exact: true })).toBeVisible()
	expect(await page.locator('main section[id]').evaluateAll(elements => elements.map(element => element.id))).toEqual(['demo', 'features', 'examples'])
	await expect(page.locator('#demo video')).toHaveCount(0)
	await expect(page.locator('#features article h3')).toHaveText(features)
	await expect(page.getByRole('navigation').getByRole('link', { name: '功能', exact: true })).toHaveAttribute('href', '/#features')
})

test('桌面悬停才显示箭头，可依序手动查看六步演示', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 })
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await page.goto('/#demo')
	const demo = page.locator('#demo')
	const heading = demo.getByRole('heading', { level: 3 })
	const prev = demo.getByRole('button', { name: '上一步' })
	const next = demo.getByRole('button', { name: '下一步' })
	await expect(demo.getByRole('button')).toHaveCount(2)
	await expect(prev).toHaveCSS('opacity', '0')
	await expect(next).toHaveCSS('opacity', '0')
	await expect(prev).toBeDisabled()
	const title = (await heading.boundingBox())!
	const imageBox = (await demo.getByRole('img').boundingBox())!
	expect(title.x + title.width).toBeLessThan(imageBox.x)

	await heading.hover()
	await expect(prev).toHaveCSS('opacity', '1')
	await expect(next).toHaveCSS('opacity', '1')
	for (const [i, [title, path]] of steps.entries()) {
		if (i > 0) await next.click()
		await expect(heading).toHaveText(title)
		await expect(demo.getByText(`第 ${i + 1} / 6 步`, { exact: true })).toBeVisible()
		if (i === 1) await expect(demo).toContainText('8 个头、22 只脚')
		if (i === 3) {
			await expect(demo).toContainText('5 只鸡、3 只兔')
			await expect(demo.locator('video')).toHaveAttribute('src', '/demo/04-video.mp4')
		} else {
			const image = demo.getByRole('img')
			await expect(image).toHaveAttribute('src', `/demo/${path}.webp`)
			await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
		}
	}
	await expect(next).toBeDisabled()
	await prev.click()
	await expect(heading).toHaveText('出一份同类题练习')
	await expect(demo).toContainText(/把多出的脚数直接当成兔子数.*生成模拟卷.*试题.*参考答案.*PDF/)
	await page.getByRole('navigation').getByRole('link', { name: '例题', exact: true }).hover()
	await expect(prev).toHaveCSS('opacity', '0')
	await expect(next).toHaveCSS('opacity', '0')
})

test('左右箭头让说明和截图一起从正确方向平滑滑入', async ({ page }) => {
	await page.goto('/#demo')
	const demo = page.locator('#demo')
	const heading = demo.getByRole('heading', { level: 3 })
	await heading.hover()
	for (const [button, title, direction] of [['下一步', '核对题目', 1], ['上一步', '导入题目', -1]] as const) {
		await demo.getByRole('button', { name: button }).click()
		await expect(heading).toHaveText(title)
		const movement = await heading.evaluate(element => {
			let layout = element.parentElement
			while (layout && !layout.getAnimations().length) layout = layout.parentElement
			const animation = layout?.getAnimations()[0]
			const image = layout?.querySelector('img')
			if (!animation?.effect || !image) return null
			const duration = animation.effect.getComputedTiming().activeDuration
			if (typeof duration !== 'number') return null
			animation.pause()
			const position = () => [element.getBoundingClientRect().x, image.getBoundingClientRect().x]
			animation.currentTime = 0
			const start = position()
			animation.currentTime = duration * 0.45
			const midway = position()
			animation.finish()
			return { start, midway, end: position(), duration }
		})
		expect(movement).not.toBeNull()
		const { start, midway, end, duration } = movement!
		expect(duration).toBeGreaterThanOrEqual(200)
		for (let i = 0; i < start.length; i++) {
			expect((start[i] - midway[i]) * direction).toBeGreaterThan(1)
			expect((midway[i] - end[i]) * direction).toBeGreaterThan(1)
		}
	}
})

test('键盘可操作箭头，焦点在按钮上时不自动跳步', async ({ page }) => {
	await page.clock.install()
	await page.goto('/#demo')
	const demo = page.locator('#demo')
	const prev = demo.getByRole('button', { name: '上一步' })
	const next = demo.getByRole('button', { name: '下一步' })
	await prev.focus()
	await page.keyboard.press('Tab')
	await expect(next).toBeFocused()
	await expect(next).toHaveCSS('opacity', '1')
	await page.keyboard.press('Enter')
	await expect(demo.getByRole('heading', { level: 3 })).toHaveText('核对题目')
	await expect(next).toBeFocused()
	await page.clock.runFor(3_500)
	await expect(demo.getByRole('heading', { level: 3 })).toHaveText('核对题目')
	await page.keyboard.press('Shift+Tab')
	await page.keyboard.press('Enter')
	await expect(demo.getByRole('heading', { level: 3 })).toHaveText('导入题目')
	await expect(prev).toBeFocused()
	await expect(prev).toBeDisabled()
})

test('演示离开视野时暂停，在视野内每 3 秒切一步并回到第一步', async ({ page }) => {
	await page.clock.install()
	await page.clock.pauseAt(new Date(Date.now() + 1000))
	await page.goto('/#demo')
	const demo = page.locator('#demo')
	const current = demo.getByRole('heading', { level: 3 })
	await expect(demo.getByRole('button', { name: '下一步' })).toBeVisible()
	await expect(current).toHaveText(steps[0][0])
	await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
	await expect(demo).not.toBeInViewport()
	await page.clock.runFor(7_000)
	await expect(current).toHaveText(steps[0][0])

	await demo.scrollIntoViewIfNeeded()
	await expect(demo).toBeInViewport({ ratio: 0.5 })
	await page.clock.runFor(2_900)
	await expect(current).toHaveText(steps[0][0])
	await page.clock.runFor(200)
	await expect(current).toHaveText(steps[1][0])
	for (const index of [...steps.keys()].slice(2).concat(0)) {
		await page.clock.runFor(3_100)
		await expect(current).toHaveText(steps[index][0])
	}
})

test('第 4 步原位播放讲解，不被轮播打断，切走即停止', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 })
	await page.clock.install()
	const requests: string[] = []
	page.on('request', request => {
		if (new URL(request.url()).pathname === '/demo/04-video.mp4') requests.push(request.url())
	})
	await page.goto('/#demo')
	const demo = page.locator('#demo')
	const current = demo.getByRole('heading', { level: 3 })
	await expect(demo.getByRole('button', { name: '下一步' })).toBeVisible()
	await expect(demo).toBeInViewport({ ratio: 0.5 })
	for (const [title] of steps.slice(1, 4)) {
		await page.clock.runFor(3_100)
		await expect(current).toHaveText(title)
	}

	const video = demo.locator('video')
	await expect(video).toBeVisible()
	await expect(video).toHaveAttribute('controls', '')
	await expect(video).toHaveAttribute('playsinline', '')
	await expect(video).toHaveAttribute('poster', '/demo/04-video.webp')
	await expect(video).toHaveJSProperty('paused', true)
	expect(requests).toHaveLength(0)
	await video.evaluate(element => (element as HTMLVideoElement).play())
	await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).currentTime)).toBeGreaterThan(0)
	await page.clock.runFor(3_500)
	await expect(current).toHaveText('跟着视频讲一遍')
	const playing = (await video.elementHandle())!
	await demo.getByRole('button', { name: '下一步' }).press('Enter')
	await expect(current).toHaveText('出一份同类题练习')
	await expect.poll(() => playing.evaluate(element => (element as HTMLVideoElement).paused)).toBe(true)
	await expect(video).toHaveCount(0)
	await page.getByRole('navigation').getByRole('link', { name: '例题', exact: true }).focus()
	await page.clock.runFor(3_100)
	await expect(current).toHaveText('预览 A4 试卷')
})

test('悬停时可手动选步，移开鼠标后自动切到下一步', async ({ page }) => {
	await page.clock.install()
	await page.goto('/#demo')
	const demo = page.locator('#demo')
	const current = demo.getByRole('heading', { level: 3 })
	const next = demo.getByRole('button', { name: '下一步' })
	await current.hover()
	await expect(next).toHaveCSS('opacity', '1')
	await page.clock.runFor(3_500)
	await expect(current).toHaveText(steps[0][0])
	await next.click()
	await expect(current).toHaveText(steps[1][0])
	await page.clock.runFor(3_500)
	await expect(current).toHaveText(steps[1][0])
	await page.getByRole('navigation').getByRole('link', { name: '例题', exact: true }).hover()
	await page.clock.runFor(3_100)
	await expect(current).toHaveText(steps[2][0])
})

test('减少动态效果时不自动轮播，手动切换也不滑动', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await page.clock.install()
	await page.goto('/#demo')
	const demo = page.locator('#demo')
	const current = demo.getByRole('heading', { level: 3 })
	const next = demo.getByRole('button', { name: '下一步' })
	await expect(next).toBeVisible()
	await page.clock.runFor(7_000)
	await expect(current).toHaveText(steps[0][0])
	await next.press('Enter')
	await expect(current).toHaveText(steps[1][0])
	await expect(demo.locator('img')).toHaveCount(1)
	await expect(demo.getByRole('img')).toBeInViewport()
})

test('脚本加载期间先展示首步，按钮就绪后第一次点击即可切换', async ({ page }) => {
	let releaseScripts!: () => void
	const ready = new Promise<void>(resolve => { releaseScripts = resolve })
	await page.route('**/_next/static/**', async route => {
		if (route.request().resourceType() === 'script') await ready
		await route.continue()
	})
	const demo = page.locator('#demo')
	const current = demo.getByRole('heading', { level: 3 })
	const next = demo.getByRole('button', { name: '下一步' })
	try {
		await page.goto('/#demo', { waitUntil: 'commit' })
		await expect(current).toHaveText('导入题目')
		await current.hover()
		await expect(demo.getByRole('button')).toHaveCount(0)
	} finally {
		releaseScripts()
	}
	await expect(next).toHaveCSS('opacity', '1')
	await next.click()
	await expect(current).toHaveText('核对题目')
})

test('截图加载失败时，操作说明和切换仍可用', async ({ page }) => {
	await page.route('**/demo/*.webp', route => route.abort())
	await page.goto('/#demo')
	const demo = page.locator('#demo')
	await demo.getByRole('heading', { level: 3 }).hover()
	const next = demo.getByRole('button', { name: '下一步' })
	await next.click()
	await next.click()
	await expect(demo.getByRole('heading', { name: '看看容易错在哪' })).toBeVisible()
	await expect(demo).toContainText('每 2 只脚')
})

test.describe('禁用脚本的静态首页', () => {
	test.use({ javaScriptEnabled: false })
	test('六步可以按顺序独立阅读', async ({ page }) => {
		await page.goto('/#demo')
		const demo = page.locator('#demo')
		const list = demo.getByRole('list', { name: '全部演示步骤' })
		await expect(list.getByRole('listitem')).toHaveCount(6)
		await expect(list.locator('li strong')).toHaveText(steps.map(([title]) => title))
		await expect(demo.getByRole('button')).toHaveCount(0)
		await expect(page.locator('#features article h3')).toHaveText(features)
	})
})
