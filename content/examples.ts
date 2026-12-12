export type ExampleSlug = 'triangle-midsegment-proof' | 'series-parallel-circuit' | 'infer-molecular-formula'

export type Example = {
	slug: ExampleSlug
	number: '01' | '02' | '03'
	subject: '数学' | '物理' | '化学'
	grade: '初一' | '初二' | '初三'
	title: string
	prompt: string
	stuck: string
	preview: string
	explanation: string
	steps: readonly string[]
	conclusion: string
	posterAlt: string
	questionFigure?: true
}

export const EXAMPLES: readonly Example[] = [
	{
		slug: 'triangle-midsegment-proof', number: '01', subject: '数学', grade: '初二',
		title: '三角形的中位线，怎么证明？',
		prompt: '在三角形 ABC 中，D、E 分别是 AB、AC 的中点。证明 DE ∥ BC，且 DE = ½BC。',
		stuck: '从图上看得出 DE 和 BC 平行，但不知道怎么用已知的中点条件证明。',
		preview: '只有两个中点，怎么证明两条线平行？关键是把 DE 延长一倍。',
		explanation: '先问：「如果让 DE 变成原来的两倍，它能不能和 BC 一样长？」引导孩子延长 DE、连出一条新边，再看看图里出现了哪些可证明相等的边和角。',
		steps: [
			'延长 DE 到点 F，使 EF = DE，连接 CF。E 是 AC 的中点，所以 AE = CE。',
			'∠AED 和 ∠CEF 是对顶角。由 AE = CE、DE = FE 及这对夹角相等，按边角边（SAS）得到 △AED ≌ △CEF。',
			'全等给出 AD = CF、∠ADE = ∠CFE。由内错角相等，AD ∥ CF。又因为 D 是 AB 的中点，DB = AD，所以 DB 与 CF 平行且等长。',
			'四边形 DBCF 的一组对边平行且等长，因此它是平行四边形。于是 DF ∥ BC，且 DF = BC。因为 DF = 2DE，就得到 DE ∥ BC、DE = ½BC。',
		],
		conclusion: 'DE ∥ BC，且 DE = ½BC。',
		posterAlt: '三角形 ABC 中，D 是 AB 的中点，E 是 AC 的中点，图中已连接 DE。',
		questionFigure: true,
	},
	{
		slug: 'series-parallel-circuit', number: '02', subject: '物理', grade: '初三',
		title: '电流分成两路后，各有多大？',
		prompt: '如图，理想电源电压为 12 V。R₁ = 2 Ω，与 R₂ = 6 Ω、R₃ = 3 Ω 组成的并联部分串联，导线电阻忽略不计。判断外电路的电流方向，求干路、两条支路的电流，以及三个电阻各自两端的电压。',
		stuck: '知道电流会分流，却以为两条支路平均分；或者把 12 V 同时当成每个电阻的电压。',
		preview: '先沿电路图追踪电流，再用串联分压和并联同压，算出每条支路的电流。',
		explanation: '请孩子从电源正极出发，用手指沿导线走一遍，并圈出分流、汇流的两个节点。两条支路接在同一对节点上，电压相同，但电阻不同，电流并不相等。',
		steps: [
			'约定电流从电源正极流出，经过 R₁ 后分别流过 R₂、R₃，在另一节点汇合，再回到电源负极。',
			'先算并联部分：1/R并 = 1/6 + 1/3，因此 R并 = 2 Ω。再与 R₁ 相加，电路总电阻为 4 Ω。',
			'用欧姆定律求干路电流：I总 = 12 V ÷ 4 Ω = 3 A。R₁ 和并联部分串联，所以流经 R₁ 的电流也是 3 A。',
			'R₁ 两端电压 U₁ = 3 A × 2 Ω = 6 V。并联部分两端剩下 12 V − 6 V = 6 V，两个支路电压相同，因此 U₂ = U₃ = 6 V。',
			'I₂ = 6 V ÷ 6 Ω = 1 A，I₃ = 6 V ÷ 3 Ω = 2 A。两支路电流相加是 3 A，与干路电流一致。',
		],
		conclusion: '干路 3 A，R₂ 支路 1 A，R₃ 支路 2 A；三个电阻两端均为 6 V。',
		posterAlt: '串并联电路图：12 V 电源，2 Ω 电阻串联由 6 Ω 和 3 Ω 电阻组成的并联支路。',
		questionFigure: true,
	},
	{
		slug: 'infer-molecular-formula', number: '03', subject: '化学', grade: '初三',
		title: '从燃烧产物推断未知物的分子式',
		prompt: '一种只含 C、H、O 的物质，取 9.2 g 完全燃烧，生成 17.6 g CO₂ 和 10.8 g H₂O。已知该物质的相对分子质量为 46，相对原子质量取 C = 12、H = 1、O = 16。求该物质的分子式。',
		stuck: '误把产物中的氧全部算给样品，或者把元素的质量比直接当成分子里的原子个数比。',
		preview: '二氧化碳和水都含氧，为什么不能直接用它们算样品里的氧？',
		explanation: '先追踪元素从哪儿来：产物里的碳和氢都来自样品，而氧还可能来自参与反应的氧气。把碳和氢的质量算出来，剩下的才是样品里的氧。再问：「一个碳原子比一个氢原子重，克数能直接用来数原子吗？」',
		steps: [
			'CO₂ 的相对分子质量为 44，其中碳占 12/44。样品中的碳质量为 17.6 g × 12/44 = 4.8 g。',
			'H₂O 的相对分子质量为 18，其中氢占 2/18。样品中的氢质量为 10.8 g × 2/18 = 1.2 g。',
			'样品只含三种元素，氧质量为 9.2 g − 4.8 g − 1.2 g = 3.2 g。',
			'各元素的质量除以各自的相对原子质量，得到原子个数比：4.8/12 ∶ 1.2/1 ∶ 3.2/16 = 0.4 ∶ 1.2 ∶ 0.2 = 2 ∶ 6 ∶ 1。',
			'最简式是 C₂H₆O，其相对式量为 2 × 12 + 6 × 1 + 16 = 46。相对分子质量也是 46，倍数为 1，分子式就是 C₂H₆O。',
		],
		conclusion: '分子式为 C₂H₆O；只凭分子式不能确定分子的具体结构。',
		posterAlt: '题面列出 9.2 g 未知样品、17.6 g 二氧化碳、10.8 g 水和相对分子质量 46。',
	},
]

export function getExample(slug: string): Example | undefined {
	return EXAMPLES.find(example => example.slug === slug)
}
