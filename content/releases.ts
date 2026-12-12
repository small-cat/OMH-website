export type ReleaseByPlatform = {
	macos: { channel: 'dmg'; url: string; version: string; sha256: string } | null
	windows: { channel: 'exe'; url: string; version: string; sha256: string } | null
	android: { channel: 'store' | 'apk'; url: string; version: string } | null
}

type Download = { url: string; label: string; version: string; details: string }
type DownloadCard = { id: keyof ReleaseByPlatform; label: string; download: Download | null }

export function validatedUrl(release: { url: string; version: string } | null): URL | undefined {
	if (!release?.version.trim()) return
	try {
		const url = new URL(release.url)
		if (url.protocol === 'https:' && !url.username && !url.password) return url
	} catch {
		return undefined
	}
}

export function validSha256(sha256: string): boolean {
	return sha256.length === 64 && /^[0-9a-f]+$/i.test(sha256)
}

export function buildDownloadCards(releases: ReleaseByPlatform): readonly DownloadCard[] {
	const { macos, windows, android } = releases
	const macUrl = validatedUrl(macos)
	const windowsUrl = validatedUrl(windows)
	const androidUrl = validatedUrl(android)
	const apk = android?.channel === 'apk'
	return [
		{
			id: 'macos', label: 'macOS',
			download: macos && macUrl && validSha256(macos.sha256) ? {
				url: macUrl.href, label: '下载 DMG', version: macos.version.trim(),
				details: `Apple Silicon（M 系列） · SHA-256: ${macos.sha256}`,
			} : null,
		},
		{
			id: 'windows', label: 'Windows',
			download: windows && windowsUrl && validSha256(windows.sha256) ? {
				url: windowsUrl.href, label: '下载 EXE', version: windows.version.trim(),
				details: `x64 · SHA-256: ${windows.sha256}`,
			} : null,
		},
		{
			id: 'android', label: 'Android',
			download: android && androidUrl ? {
				url: androidUrl.href, label: apk ? '下载 APK' : '前往应用商店', version: android.version.trim(),
				details: apk ? '独立 APK · 请按发布页说明核对文件、系统要求和安装步骤。' : '商店版 · 请在商店页面查看设备支持情况。',
			} : null,
		},
	]
}
