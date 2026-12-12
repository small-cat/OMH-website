import { defineConfig } from '@playwright/test'

const url = 'http://127.0.0.1:4326'

export default defineConfig({
	testDir: './tests',
	use: { channel: 'chrome', baseURL: url },
	webServer: {
		command: 'python3 scripts/serve-static.py out',
		url,
		reuseExistingServer: false,
		stdout: 'ignore',
		stderr: 'ignore',
	},
})
