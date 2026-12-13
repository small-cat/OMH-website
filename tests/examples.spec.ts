import { expect, test, type Page } from '@playwright/test'

const cases = [
	{ slug: 'square-perpendicular-lines', conclusion: 'AE ⟂ BF', figure: /正方形.*E.*F.*P/ },
	{ slug: 'series-parallel-circuit', conclusion: /3 A.*1 A.*2 A.*6 V/, figure: /电路.*12 V/ },
	{ slug: 'infer-molecular-formula', conclusion: 'C₂H₆O', figure: undefined },
] as const

test('首页显示三段带封面的视频，播放前不请求成片', async ({ page }) => {
	const videos: string[] = []
	const posters = new Set<string>()
	page.on('request', request => { if (new URL(request.url()).pathname.endsWith('.mp4')) videos.push(request.url()) })
	page.on('response', response => { if (response.ok()) posters.add(new URL(response.url()).pathname) })
	await page.goto('/')
	await page.getByRole('navigation').getByRole('link', { name: '例题', exact: true }).click()
	await expect(page).toHaveURL(/#examples$/)
	const showcase = page.locator('#examples')
	await expect(showcase.locator('video[controls]:not([autoplay])')).toHaveCount(3)
	await expect(showcase.getByRole('link').first()).toHaveAttribute('href', '/examples/square-perpendicular-lines/')
	for (const { slug } of cases) {
		const video = showcase.locator(`video[src="/examples/${slug}.mp4"]`)
		await expect(video).toBeVisible()
		await expect(video).toHaveAttribute('preload', 'none')
		await expect(video).toHaveAttribute('poster', `/examples/${slug}.webp`)
		await expect.poll(() => posters.has(`/examples/${slug}.webp`)).toBe(true)
		await expect(showcase.locator(`a[href="/examples/${slug}/"] video`)).toHaveCount(0)
	}
	expect(videos).toEqual([])
})

for (const { slug, conclusion } of cases) {
	test(`${slug} 可在首页原位播放，再单独打开详情`, async ({ page }) => {
		if (slug === 'series-parallel-circuit') await page.setViewportSize({ width: 390, height: 844 })
		await page.goto('/#examples')
		const video = page.locator(`#examples video[src="/examples/${slug}.mp4"]`)
		await expect(video).toBeVisible()
		if (slug === 'square-perpendicular-lines') {
			await video.hover()
			const size = (await video.boundingBox())!
			// Center of Chrome's native play button, above the controls' bottom padding.
			await video.click({ position: { x: 25, y: size.height - 49 } })
		} else {
			await video.press('Space')
		}
		await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0)
		await expect(page).toHaveURL(/#examples$/)
		if (slug === 'series-parallel-circuit') {
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
		}
		await page.locator(`#examples a[href="/examples/${slug}/"]`).click()
		await expect(page).toHaveURL(new RegExp(`/examples/${slug}/$`))
		await expect(page.locator('.example-conclusion')).toContainText(conclusion)
	})
}

test.describe('禁用 JavaScript 的静态详情', () => {
	test.use({ javaScriptEnabled: false })
	for (const { slug, conclusion, figure } of cases) {
		test(`${slug} 直达和刷新仍有完整解法`, async ({ page }) => {
			expect((await page.goto(`/examples/${slug}`))?.status()).toBe(200)
			expect((await page.reload())?.status()).toBe(200)
			const article = page.getByRole('article')
			if (slug === 'square-perpendicular-lines') {
				await expect(article.getByRole('heading', { level: 1 })).toHaveText('为什么 AE 和 BF 垂直？')
				await expect(article.getByText('五年级数学', { exact: false })).toBeVisible()
				await expect(article.getByRole('region', { name: '解题步骤' })).toContainText('90°')
			}
			for (const name of ['题目', '孩子可能卡在哪', '怎么讲', '解题步骤', '讲解视频']) {
				await expect(article.getByRole('heading', { name, exact: true })).toBeVisible()
			}
			await expect(article.locator('.example-conclusion')).toContainText(conclusion)
			if (figure) {
				const diagram = article.getByRole('region', { name: '题目' }).getByRole('img', { name: figure })
				await expect(diagram).toBeVisible()
				await expect.poll(() => diagram.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
			}
			await expect(article.locator('video[controls]:not([autoplay])')).toBeVisible()
			await expect(article.getByRole('link', { name: '返回全部例题' })).toHaveAttribute('href', '/#examples')
		})
	}
})

test('未知例题返回 404', async ({ request }) => {
	expect((await request.get('/examples/not-a-real-example/')).status()).toBe(404)
})

async function startVideo(page: Page) {
	await page.getByRole('heading', { name: '讲解视频' }).click()
	const video = page.locator('video')
	await video.evaluate((element: HTMLVideoElement) => { void element.play().catch(() => undefined) })
	return video
}

for (const { slug } of cases) {
	test(`${slug} 的详情视频可播放`, async ({ page }) => {
		expect((await page.goto(`/examples/${slug}/`))?.status()).toBe(200)
		const video = await startVideo(page)
		await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0)
	})
}

test('视频请求失败仍可阅读完整解法', async ({ page }) => {
	await page.route('**/square-perpendicular-lines.mp4', route => route.abort())
	expect((await page.goto('/examples/square-perpendicular-lines/'))?.status()).toBe(200)
	const video = await startVideo(page)
	await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.error !== null)).toBe(true)
	await expect(page.getByRole('article')).toContainText('AE ⟂ BF')
	await expect(page.getByRole('heading', { name: '孩子可能卡在哪' })).toBeVisible()
	await expect(page.getByRole('heading', { name: '解题步骤' })).toBeVisible()
})
