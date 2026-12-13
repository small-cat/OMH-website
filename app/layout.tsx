import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import SiteHeader from '../components/site-header'
import './globals.css'

export const metadata: Metadata = {
	title: { default: 'OhMyHomeWork｜给家长的作业辅导工具', template: '%s｜OhMyHomeWork' },
	description: '拍张题目的照片，或手动输入题目，看看孩子可能在哪一步卡住、这一步可以怎么讲。把卡住的地方记下来，还能出一份可打印的练习卷。',
}

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html lang="zh-CN">
			<body>
				<a className="skip-link" href="#main-content">跳到正文</a>
				<SiteHeader hasFeatures hasExamples hasDownloads />
				<main id="main-content" tabIndex={-1}>{children}</main>
				<footer className="site-footer">
					<div className="frame">
						<span>OhMyHomeWork</span>
						<a href="https://my.feishu.cn/share/base/form/shrcnFhSMDJVCAXXzZUA5Y8ibnh">意见反馈</a>
					</div>
				</footer>
			</body>
		</html>
	)
}
