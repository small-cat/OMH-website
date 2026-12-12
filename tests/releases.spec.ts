import { expect, test } from '@playwright/test'
import { buildDownloadCards } from '../content/releases'

const empty = { macos: null, windows: null, android: null }
const mac = { channel: 'dmg', url: 'https://downloads.example.test/OhMyHomeWork-arm64.dmg', version: '0.1.0', sha256: 'a'.repeat(64) } as const
const windows = { channel: 'exe', url: 'https://downloads.example.test/OhMyHomeWork-setup-x64.exe', version: '0.1.0', sha256: 'b'.repeat(64) } as const
const apk = { channel: 'apk', url: 'https://downloads.example.test/OhMyHomeWork.apk', version: '0.1.0' } as const
const store = { channel: 'store', url: 'https://play.google.com/store/apps/details?id=example.app', version: '0.1.0' } as const

test('只有已配置的平台点亮下载', () => {
	expect(buildDownloadCards(empty).map(card => card.download)).toEqual([null, null, null])
	const [first, second, third] = buildDownloadCards({ ...empty, macos: mac })
	expect(first.download).toMatchObject({ label: '下载 DMG', url: mac.url, version: mac.version })
	expect(first.download?.details).toContain('Apple Silicon')
	expect(first.download?.details).toContain(mac.sha256)
	expect([second.download, third.download]).toEqual([null, null])
	const withWindows = buildDownloadCards({ ...empty, windows })
	expect(withWindows.map(card => card.id)).toEqual(['macos', 'windows', 'android'])
	expect(withWindows.map(card => card.download?.label)).toEqual([undefined, '下载 EXE', undefined])
	expect(withWindows[1].download).toMatchObject({ url: windows.url, version: windows.version, details: `x64 · SHA-256: ${windows.sha256}` })
	for (const [android, label] of [[apk, '下载 APK'], [store, '前往应用商店']] as const) {
		const cards = buildDownloadCards({ ...empty, android })
		expect(cards.map(card => card.download?.label)).toEqual([undefined, undefined, label])
		expect(cards[2].download).toMatchObject({ url: android.url, version: android.version })
	}
})

const invalidDesktopFields = [
	{ url: '#' }, { url: 'http://example.test/app' }, { url: 'https://' }, { url: 'https://user:password@example.test/app' },
	{ version: '   ' }, { sha256: 'a'.repeat(63) }, { sha256: 'g'.repeat(64) },
]

test('拒绝无效的桌面下载链接、版本和 SHA-256', () => {
	for (const fields of invalidDesktopFields) {
		const cards = buildDownloadCards({ ...empty, macos: { ...mac, ...fields }, windows: { ...windows, ...fields } })
		expect(cards[0]).toMatchObject({ id: 'macos', download: null })
		expect(cards[1]).toMatchObject({ id: 'windows', download: null })
	}
})
