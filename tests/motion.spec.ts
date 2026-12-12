import { expect, test } from '@playwright/test'

test.use({ hasTouch: true, isMobile: true })

for (const { width, reducedMotion } of [
	{ width: 320, reducedMotion: 'reduce' },
	{ width: 390, reducedMotion: 'reduce' },
	{ width: 390, reducedMotion: 'no-preference' },
] as const) {
	test(`${width}px (${reducedMotion}) 无横向滚动，固定导航不遮住入口或锚点`, async ({ page }) => {
		await page.setViewportSize({ width, height: 844 })
		await page.emulateMedia({ reducedMotion })
		await page.goto('/')
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
		await page.getByRole('link', { name: '看一次完整演示' }).click()
		await expect(page).toHaveURL(/#demo$/)
		const demo = page.locator('#demo')
		await expect(demo.getByRole('heading', { name: '导入题目' })).toBeVisible()
		const next = demo.getByRole('button', { name: '下一步' })
		const prev = demo.getByRole('button', { name: '上一步' })
		await expect(next).toHaveCSS('opacity', '1')
		await expect(prev).toHaveCSS('opacity', '1')
		await next.tap()
		await expect(demo.getByRole('heading', { level: 3 })).toHaveText('核对识别结果')
		await prev.tap()
		await expect(demo.getByRole('heading', { level: 3 })).toHaveText('导入题目')
		const title = (await demo.getByRole('heading', { level: 3 }).boundingBox())!
		const image = (await demo.getByRole('img').boundingBox())!
		expect(title.y + title.height).toBeLessThan(image.y)
		for (const button of [prev, next]) {
			const box = (await button.boundingBox())!
			expect(box.width).toBeGreaterThanOrEqual(24)
			expect(box.height).toBeGreaterThanOrEqual(24)
		}
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
		for (const anchor of ['demo', 'features']) {
			if (anchor === 'features') {
				await page.getByRole('navigation').getByRole('link', { name: '功能', exact: true }).click()
				await expect(page).toHaveURL(/#features$/)
			}
			const top = await page.locator(`#${anchor}`).evaluate(element => element.getBoundingClientRect().top)
			const headerBottom = await page.getByRole('banner').evaluate(element => element.getBoundingClientRect().bottom)
			expect(top).toBeGreaterThanOrEqual(headerBottom - 1)
			expect(top).toBeLessThan(180)
		}
	})
}
