import { expect, test } from '@playwright/test'

test('首页从例题引导到下载与使用，不单列费用说明', async ({ page }) => {
	await page.goto('/')
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^作业不会辅导，孩子习题不会做，\s*试试 OhMyHomeWork$/)
	const start = page.getByRole('region', { name: '想拿一道题试试？' })
	await expect(start).toBeVisible()
	await expect(page.getByRole('heading', { name: '费用说明' })).toHaveCount(0)
	await start.getByRole('link', { name: '查看下载与使用' }).click()
	await expect(page).toHaveURL(/\/download\/$/)
})

test('首页和下载页的页脚提供飞书意见反馈入口', async ({ page }) => {
	for (const path of ['/', '/download/']) {
		await page.goto(path)
		const link = page.getByRole('contentinfo').getByRole('link', { name: '意见反馈', exact: true })
		await expect(link).toBeVisible()
		await expect(link).toHaveAttribute('href', 'https://my.feishu.cn/share/base/form/shrcnFhSMDJVCAXXzZUA5Y8ibnh')
	}
})

test('公开首页与详情只请求站点静态资源', async ({ page }) => {
	const requests: URL[] = []
	page.on('request', request => requests.push(new URL(request.url())))
	const home = await page.goto('/')
	expect(home?.status()).toBe(200)
	const origin = new URL(page.url()).origin
	for (const path of ['/examples/square-perpendicular-lines/', '/examples/series-parallel-circuit/', '/examples/infer-molecular-formula/']) {
		expect((await page.goto(path))?.status()).toBe(200)
	}
	expect(requests.some(url => url.pathname.endsWith('.webp'))).toBe(true)
	expect(requests.filter(url => url.origin !== origin || /^\/api(?:\/|$)/.test(url.pathname) || url.pathname.endsWith('.mp4'))).toEqual([])
})

test('静态 404 在系统浅色模式下保留可读导航', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light' })
	await page.goto('/404.html')
	await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(5, 5, 5)')
	await expect(page.getByRole('navigation').getByRole('link', { name: '例题' })).toHaveCSS('color', 'rgb(245, 244, 238)')
	await page.getByRole('main').getByRole('link', { name: '回到首页' }).click()
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^作业不会辅导，孩子习题不会做，\s*试试 OhMyHomeWork$/)
})

test('下载与首页共用浅色主题，例题详情保留深色主题', async ({ page }) => {
	for (const [path, background, color] of [
		['/download/', 'rgb(251, 252, 255)', 'rgb(21, 26, 50)'],
		['/examples/square-perpendicular-lines/', 'rgb(5, 5, 5)', 'rgb(245, 244, 238)'],
	]) {
		await page.goto(path)
		await expect(page.locator('body')).toHaveCSS('background-color', background)
		const features = page.getByRole('navigation').getByRole('link', { name: '功能', exact: true })
		await expect(features).toHaveCSS('color', color)
		await features.click()
		await expect(page).toHaveURL(/\/#features$/)
		await expect(page.getByRole('heading', { name: '看看这题还能怎么讲' })).toBeVisible()
	}
})

test('外壳未切换浅色主题时，首页浅底功能卡文字仍可阅读', async ({ page }) => {
	await page.goto('/#features')
	// Model a browser that leaves the body on its default theme.
	await page.locator('body').evaluate(body => body.style.setProperty('--paper', '#f5f4ee'))
	await expect(page.locator('#features h3').first()).toHaveCSS('color', 'rgb(21, 26, 50)')
})

test('键盘跳到正文', async ({ page }) => {
	await page.goto('/')
	await page.keyboard.press('Tab')
	await expect(page.getByRole('link', { name: '跳到正文' })).toBeFocused()
	await page.keyboard.press('Enter')
	await expect(page.locator('main#main-content')).toBeFocused()
})
