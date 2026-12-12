import { expect, test } from '@playwright/test'

test.describe('无脚本下载页', () => {
	test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })

	test('桌面安装包可直达，Android 没有下载按钮', async ({ page }) => {
		const gitcodeRequests: string[] = []
		await page.route('**/*gitcode.com/**', route => {
			gitcodeRequests.push(route.request().url())
			return route.abort()
		})

		expect((await page.goto('/download'))?.status()).toBe(200)
		await expect(page.getByRole('article').getByRole('heading')).toHaveText(['macOS', 'Windows', 'Android'])
		for (const [platform, architecture, extension, filename] of [
			['macOS', 'Apple Silicon', 'DMG', 'OhMyHomeWork-arm64.dmg'],
			['Windows', 'x64', 'EXE', 'OhMyHomeWork-setup-x64.exe'],
		]) {
			const card = page.getByRole('article', { name: platform })
			await expect(card.getByText(/^版本 \S/)).toBeVisible()
			await expect(card).toContainText(architecture)
			await expect(card.getByText(/SHA-256: [0-9a-f]{64}$/i)).toBeVisible()
			const href = await card.getByRole('link', { name: `下载 ${extension}`, exact: true }).getAttribute('href')
			const url = new URL(href!)
			expect(url.origin).toBe('https://gitcode.com')
			expect(url.pathname.split('/').at(-1)).toBe(filename)
		}
		const android = page.getByRole('article', { name: 'Android' })
		await expect(android.getByText('尚未开放下载', { exact: true })).toBeVisible()
		await expect(android.getByRole('link')).toHaveCount(0)
		await expect(page.getByText('离线渲染自检', { exact: false })).toBeVisible()
		expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0)
		expect(gitcodeRequests).toEqual([])
	})
})

test('Android 状态不把工具链准备说成已验证渲染', async ({ page }) => {
	await page.goto('/download/')
	const android = page.getByRole('article', { name: 'Android' })
	await expect(android).toContainText('离线渲染尚未验证')
})

test('顶部不单列费用，下载与使用页仍明确说明费用', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 })
	await page.goto('/')
	const navigation = page.getByRole('navigation', { name: '主导航' })
	await expect(navigation.getByRole('link', { name: /费用/ })).toHaveCount(0)
	await expect(navigation.getByRole('link', { name: '例题', exact: true })).toBeVisible()
	await navigation.getByRole('link', { name: '下载与使用', exact: true }).click()
	await expect(page).toHaveURL(/\/download\/$/)
	await page.goto('/download/#pricing')
	const pricing = page.getByRole('region', { name: '费用说明' })
	await expect(pricing.getByRole('heading', { name: '费用说明' })).toBeInViewport()
	await expect.poll(() => pricing.evaluate(section => {
		const header = document.querySelector('.site-header')!.getBoundingClientRect()
		return section.getBoundingClientRect().top - header.bottom
	})).toBeGreaterThanOrEqual(-1)
	await expect(pricing).toContainText('App 尚未定价')
	await expect(pricing).toContainText(/例题和讲解视频.*无需 API Key/)
	await expect(pricing).toContainText(/模型服务商可能收费.*与 App 定价无关/)
})
