import { expect, test } from '@playwright/test'
import { loadLatestDesktopReleases } from '../content/gitcode-release'

const macName = 'OhMyHomeWork-arm64.dmg'
const winName = 'OhMyHomeWork-setup-x64.exe'
const mac = { type: 'attach', name: macName, browser_download_url: `https://downloads.example.test/new/${macName}`, digest: `sha256:${'a'.repeat(64)}` }
const win = { type: 'attach', name: winName, browser_download_url: `https://downloads.example.test/new/${winName}`, digest: `sha256:${'b'.repeat(64)}` }
const release = { tag_name: 'latest', body: ' v9.8.7 ', assets: [win, { ...mac, name: `${macName}.bak` }, { ...mac, type: 'source', digest: null }, mac] }

test('按固定附件名读取各桌面安装包，从 body 取得版本', async () => {
	const fetchRelease: typeof fetch = async (url, options) => {
		expect(url).toBe('https://gitcode.com/api/v5/repos/EugeneWu/OhMyHomeWork-publication/releases/latest')
		expect(options?.signal).toBeInstanceOf(AbortSignal)
		expect(options?.cache).toBe('no-store')
		return Response.json(release)
	}
	await expect(loadLatestDesktopReleases(fetchRelease)).resolves.toEqual({
		macos: { channel: 'dmg', version: 'v9.8.7', url: mac.browser_download_url, sha256: 'a'.repeat(64) },
		windows: { channel: 'exe', version: 'v9.8.7', url: win.browser_download_url, sha256: 'b'.repeat(64) },
		android: null,
	})
})

test('接口不可用或返回非 JSON，不回退到旧下载信息', async () => {
	await expect(loadLatestDesktopReleases(async () => { throw new DOMException('Network timeout', 'TimeoutError') })).rejects.toThrow(/GitCode.*请求失败/)
	await expect(loadLatestDesktopReleases(async () => new Response('unavailable', { status: 503 }))).rejects.toThrow(/GitCode.*HTTP 503/)
	await expect(loadLatestDesktopReleases(async () => new Response('<html>'))).rejects.toThrow(/GitCode.*JSON/)
})

test('拒绝空版本、缺失附件、错误校验值及不安全的下载链接', async () => {
	const cases = [
		[{ ...release, body: '  ' }, /body/],
		[{ ...release, assets: [null, mac] }, /OhMyHomeWork-setup-x64\.exe/],
		[{ ...release, assets: [mac, { ...win, digest: `sha256:${'g'.repeat(64)}` }] }, /OhMyHomeWork-setup-x64\.exe.*SHA-256/],
		...['http://downloads.example.test/app.exe', 'https://user:pass@downloads.example.test/app.exe'].map(browser_download_url => [
			{ ...release, assets: [mac, { ...win, browser_download_url }] }, /OhMyHomeWork-setup-x64\.exe.*HTTPS/,
		] as const),
	] as const
	for (const [payload, error] of cases) {
		await expect(loadLatestDesktopReleases(async () => Response.json(payload))).rejects.toThrow(error)
	}
})
