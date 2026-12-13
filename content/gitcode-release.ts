import { validatedUrl, validSha256, type ReleaseByPlatform } from './releases'

const RELEASE_API = 'https://gitcode.com/api/v5/repos/EugeneWu/OhMyHomeWork-publication/releases/latest'

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null
}

function findAttachment(assets: unknown[], name: string) {
	return assets.find((item): item is Record<string, unknown> =>
		isRecord(item) && item.type === 'attach' && item.name === name,
	)
}

function desktopAsset(assets: unknown[], name: string, version: string) {
	const asset = findAttachment(assets, name)
	if (!asset) throw new Error(`GitCode 发布缺少附件 ${name}`)
	const url = typeof asset.browser_download_url === 'string' ? asset.browser_download_url : ''
	if (!validatedUrl({ url, version })) throw new Error(`GitCode 附件 ${name} 没有有效的 HTTPS 下载地址`)
	const digest = typeof asset.digest === 'string' && asset.digest.startsWith('sha256:') ? asset.digest.slice(7) : ''
	if (!validSha256(digest)) throw new Error(`GitCode 附件 ${name} 没有有效的 SHA-256 校验值`)
	return { url, version, sha256: digest }
}

export async function loadLatestReleases(fetchRelease: typeof fetch = fetch): Promise<ReleaseByPlatform> {
	let response: Response
	try {
		response = await fetchRelease(RELEASE_API, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10_000) })
	} catch {
		throw new Error('GitCode 最新发布接口请求失败')
	}
	if (!response.ok) throw new Error(`GitCode 最新发布接口返回 HTTP ${response.status}`)

	let payload: unknown
	try {
		payload = await response.json()
	} catch {
		throw new Error('GitCode 最新发布接口未返回可读取的 JSON')
	}
	const version = isRecord(payload) && typeof payload.body === 'string' ? payload.body.trim() : ''
	if (!version) throw new Error('GitCode 最新发布缺少 body 版本信息')
	if (!isRecord(payload) || !Array.isArray(payload.assets)) throw new Error('GitCode 最新发布缺少 assets 附件列表')

	const apk = findAttachment(payload.assets, 'OhMyHomeWork-arm64-v8a.apk')?.browser_download_url
	const apkUrl = typeof apk === 'string' ? validatedUrl({ url: apk, version }) : undefined
	return {
		macos: { channel: 'dmg', ...desktopAsset(payload.assets, 'OhMyHomeWork-arm64.dmg', version) },
		windows: { channel: 'exe', ...desktopAsset(payload.assets, 'OhMyHomeWork-setup-x64.exe', version) },
		android: apkUrl ? { channel: 'apk', url: apkUrl.href, version } : null,
	}
}
