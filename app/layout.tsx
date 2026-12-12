import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import SiteHeader from '../components/site-header'
import './globals.css'

export const metadata: Metadata = {
	title: { default: 'OhMyHomeWork｜给家长的辅导工具', template: '%s｜OhMyHomeWork' },
	description: '拍题或输入题目，查看按年级整理的卡点分析和分步讲解。回顾孩子实际卡住的地方，生成可打印的专项模拟卷。',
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
