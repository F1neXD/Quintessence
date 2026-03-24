export type CategoryId =
  | 'macro'
  | 'technology'
  | 'geopolitics'
  | 'capital'
  | 'consumer'
  | 'culture'

export type UserRole =
  | '投资'
  | '战略'
  | '研究'
  | '风控'
  | '收藏'

export interface UserProfile {
  role: UserRole
  interests: CategoryId[]
  createdAt: string
}

export interface Category {
  id: CategoryId
  label: string
  description: string
}

export interface Judgment {
  title: string
  summary: string
}

export interface Variable {
  name: string
  summary: string
  direction: '上修' | '观察' | '承压'
}

export interface EvidenceItem {
  id: string
  title: string
  source: string
  sourceLevel: '高' | '中高' | '中'
  quote: string
  summary: string
  signal: string
  alignment: string
  updatedAt: string
}

export interface HistoryEvent {
  id: string
  date: string
  tag: string
  title: string
  summary: string
}

export interface Signal {
  name: string
  value: string
  trend: string
  status: '稳定' | '变化中' | '关键'
  region: string
}

export interface MeetingPack {
  title: string
  subtitle: string
  pillars: string[]
  insights: string[]
  essentialTruth: string
  footnote: string
}

export interface Topic {
  id: string
  title: string
  shortTitle: string
  categoryId: CategoryId
  categoryLabel: string
  question: string
  summary: string
  updatedAt: string
  confidence: '高' | '中高' | '中' | '低'
  confidenceScore: number
  timeWindow: '短期' | '中期' | '长期'
  action: '观察' | '跟踪' | '准备' | '回避' | '深挖'
  impact: string[]
  judgments: Judgment[]
  variables: Variable[]
  conflict: {
    title: string
    summary: string
  }
  evidence: EvidenceItem[]
  history: HistoryEvent[]
  signals: Signal[]
  compareCandidates: string[]
  comparisonAxes: string[]
  upside: string[]
  fragility: string[]
  meeting: MeetingPack
}

export const categories: Category[] = [
  {
    id: 'macro',
    label: '宏观与政策',
    description: '利率、监管、财政与制度路径的持续变化。',
  },
  {
    id: 'technology',
    label: '科技与产业',
    description: '决定下一轮产业重构的基础设施与技术路线。',
  },
  {
    id: 'geopolitics',
    label: '地缘与能源',
    description: '冲突、航运、资源与供应链安全的真实约束。',
  },
  {
    id: 'capital',
    label: '资本与资产',
    description: '高价值资金如何重新定价、迁移与聚集。',
  },
  {
    id: 'consumer',
    label: '品牌与消费',
    description: '消费分层、品牌健康度与价格带重构。',
  },
  {
    id: 'culture',
    label: '艺术与文化资本',
    description: '稀缺文化资产在新财富周期里的位置。',
  },
]

export const roles: UserRole[] = ['投资', '战略', '研究', '风控', '收藏']

export const topicList: Topic[] = [
  {
    id: 'sovereign-wealth-shift',
    title: '脱钩时代的主权财富转移',
    shortTitle: '主权财富转移',
    categoryId: 'capital',
    categoryLabel: '资本与资产',
    question: '西方资产与新兴主权资金之间的配置重构，正在形成新的长期定价锚吗？',
    summary:
      '跨境配置不再单纯追逐收益率，而是围绕能源安全、产业联盟与监管友好度重建信任半径。',
    updatedAt: '2026-03-18',
    confidence: '中高',
    confidenceScore: 78,
    timeWindow: '中期',
    action: '跟踪',
    impact: ['投资', '战略', '风险'],
    judgments: [
      {
        title: '主权资金正在从流动性偏好转向控制力偏好',
        summary: '配置重心从传统公开市场扩展到能源、港口、算力与物流节点等控制型资产。',
      },
      {
        title: '美元体系内部分化并未削弱美元，而是抬升了“可进入美元资产”的门槛',
        summary: '高信用资产仍然吸引资本，但合规、制裁与政治对齐成为新的筛选层。',
      },
      {
        title: '中东与亚洲资金在欧洲的产业并购会继续抬升',
        summary: '欧洲估值压力与制造资产折价，使其成为主权资金重建工业敞口的主要承接地。',
      },
    ],
    variables: [
      {
        name: '能源价格的波动中枢',
        summary: '若油气价格维持高位，资源型主权资金的外溢能力将继续增强。',
        direction: '上修',
      },
      {
        name: '跨境审查强度',
        summary: '国家安全审查是否收紧，将决定资金能否进入关键基础设施领域。',
        direction: '观察',
      },
    ],
    conflict: {
      title: '安全优先 vs 回报优先',
      summary:
        '市场仍在争论主权资金未来是更像被动配置者，还是会在地缘裂变中演化成具有政策意图的产业资本。',
    },
    evidence: [
      {
        id: 'sw1',
        title: '欧洲基础设施并购清单',
        source: '机构并购数据库 / 2026 Q1',
        sourceLevel: '高',
        quote: '过去两个季度，能源、仓储和港口类资产交易数量高于泛金融资产 1.8 倍。',
        summary: '控制型资产被优先购买，说明配置目标已不只是收益率，而是供应链可控性。',
        signal: '控制型资产交易量上行',
        alignment: '直接支撑“控制力偏好”判断。',
        updatedAt: '2026-03-12',
      },
      {
        id: 'sw2',
        title: '跨境审查案例汇总',
        source: '政策观察备忘录',
        sourceLevel: '中高',
        quote: '制造与数据相关资产的审批周期显著拉长，而普通消费与服务资产保持稳定。',
        summary: '资本并未撤退，而是在监管边界内寻找更容易落地的资产层。',
        signal: '审查门槛结构化上移',
        alignment: '说明资金迁移路径正在被政策重塑。',
        updatedAt: '2026-03-10',
      },
      {
        id: 'sw3',
        title: '中东主权基金季度通讯',
        source: 'LP Communication 摘要',
        sourceLevel: '中高',
        quote: '新的海外配置要求优先回答“如何服务本国工业升级”。',
        summary: '海外配置被明确纳入产业回流和本土再工业化框架。',
        signal: '政策导向资本增强',
        alignment: '强化主权资金政策属性增强的判断。',
        updatedAt: '2026-03-05',
      },
    ],
    history: [
      {
        id: 'swh1',
        date: '2026-03-18',
        tag: '判断变化',
        title: '主权资金的并购范围从金融资产扩展到工业节点',
        summary: '报告主结论从“风格切换”升级为“配置目的切换”。',
      },
      {
        id: 'swh2',
        date: '2026-02-26',
        tag: '变量上修',
        title: '油价维持高位提升外溢资本能力',
        summary: '资源型国家的财政盈余超出上一轮假设。',
      },
      {
        id: 'swh3',
        date: '2026-02-02',
        tag: '分歧收敛',
        title: '欧洲制造资产折价开始被持续验证',
        summary: '多笔交易价格指向同一估值逻辑。',
      },
    ],
    signals: [
      {
        name: '欧洲工业资产成交倍数',
        value: '8.4x EBITDA',
        trend: '+0.7x / 90天',
        status: '变化中',
        region: '欧洲',
      },
      {
        name: '主权资金基础设施配置占比',
        value: '31%',
        trend: '+4.2pct / 年度',
        status: '关键',
        region: '全球',
      },
    ],
    compareCandidates: ['oil-corridor-stress', 'luxury-demand-fracture'],
    comparisonAxes: ['资本安全', '跨境监管', '供给控制', '估值折价'],
    upside: ['控制型资产再定价', '能源盈余向工业资产转化'],
    fragility: ['审查突然收紧', '油价回落导致外溢资本减弱'],
    meeting: {
      title: 'Q2 主权资本重排',
      subtitle: '资金迁移的核心不再是收益率，而是进入权与控制权。',
      pillars: [
        '欧洲工业与物流节点成为折价吸收器。',
        '主权基金的投资委员会越来越像国家战略办公室。',
        '美元资产仍强，但“可进入性”比“收益性”更关键。',
      ],
      insights: [
        '下一阶段最敏感的变量不是利率，而是并购审查速度。',
        '若能源盈余持续，中东主权资本会继续沿工业节点扩展。',
      ],
      essentialTruth: '资本的迁移正在变成秩序的迁移。',
      footnote: '建议在会前把并购审查、能源盈余和欧洲制造折价放在同一张图里。',
    },
  },
  {
    id: 'post-quantum-security',
    title: '后量子安全迁移窗口',
    shortTitle: '后量子安全',
    categoryId: 'technology',
    categoryLabel: '科技与产业',
    question: '金融和工业系统何时会从“关注后量子风险”转入“被迫迁移”？',
    summary:
      '真正的瓶颈并不在算法标准本身，而在供应链、硬件模块与遗留系统的迁移协同。',
    updatedAt: '2026-03-16',
    confidence: '中高',
    confidenceScore: 74,
    timeWindow: '中期',
    action: '准备',
    impact: ['风险', '战略', '投资'],
    judgments: [
      {
        title: '大机构会先迁移签名体系，再逐步处理密钥交换',
        summary: '为了降低业务中断风险，迁移路径将以“分层替换”而非“一次性切换”展开。',
      },
      {
        title: '硬件安全模块供应将先于软件框架成为瓶颈',
        summary: '标准一旦定稿，真正稀缺的是通过认证的设备、固件与密钥管理适配。',
      },
      {
        title: '监管会先要求“可迁移证明”，再要求“全面迁移完成”',
        summary: '合规框架会优先验证组织是否具备切换能力，而不是立刻要求全部替换。',
      },
    ],
    variables: [
      {
        name: 'HSM 与 PKI 厂商认证速度',
        summary: '认证速度决定金融体系能否在不打断业务的前提下开始批量升级。',
        direction: '观察',
      },
      {
        name: '量子计算实际突破节奏',
        summary: '若容错能力提前突破，迁移优先级将从计划事项升级为事故预防。',
        direction: '上修',
      },
    ],
    conflict: {
      title: '合规演练足够 vs 必须尽快实装',
      summary: '当前最大的争论是机构是否可以继续以演练和清单盘点代替真实切换。',
    },
    evidence: [
      {
        id: 'pq1',
        title: '银行业密码迁移演练总结',
        source: '行业协会工作组',
        sourceLevel: '高',
        quote: '参与机构中超过六成无法在 90 天内完整替换最关键的证书链。',
        summary: '说明瓶颈位于流程编排和硬件适配，而非认知缺失。',
        signal: '迁移能力低于预期',
        alignment: '支持“可迁移证明”将成为监管第一步。',
        updatedAt: '2026-03-11',
      },
      {
        id: 'pq2',
        title: '安全芯片产能跟踪',
        source: '供应链渠道调研',
        sourceLevel: '中高',
        quote: '通过新一轮认证的模块仍然集中在少数供应商手中。',
        summary: '硬件认证集中度高，使迁移节奏受制于少数厂商的出货能力。',
        signal: '硬件适配仍稀缺',
        alignment: '直接支撑“硬件先成瓶颈”的判断。',
        updatedAt: '2026-03-09',
      },
      {
        id: 'pq3',
        title: '跨境监管听证摘要',
        source: '监管公开听证',
        sourceLevel: '中',
        quote: '合规要求更强调切换计划的可执行性，而不是某个固定日期前的全量升级。',
        summary: '政策层面更关注迁移路径与证据，而非一刀切期限。',
        signal: '监管先要计划与证明',
        alignment: '强化分层迁移路径判断。',
        updatedAt: '2026-02-27',
      },
    ],
    history: [
      {
        id: 'pqh1',
        date: '2026-03-16',
        tag: '判断变化',
        title: '迁移重心从算法选择转向硬件约束',
        summary: '产品结论新增了硬件认证与密钥基础设施的优先级。',
      },
      {
        id: 'pqh2',
        date: '2026-02-20',
        tag: '变量上修',
        title: '金融机构的证书链替换准备不足',
        summary: '多家机构在演练中暴露出跨系统协调问题。',
      },
    ],
    signals: [
      {
        name: '已认证 HSM 交付周期',
        value: '22 周',
        trend: '+4 周 / 季度',
        status: '关键',
        region: '北美',
      },
      {
        name: '银行迁移演练完成率',
        value: '38%',
        trend: '+6pct / 季度',
        status: '变化中',
        region: '全球',
      },
    ],
    compareCandidates: ['ai-productivity-stack', 'solid-state-battery'],
    comparisonAxes: ['迁移成本', '基础设施依赖', '监管节奏', '供应链瓶颈'],
    upside: ['认证先行者具备议价权', '安全基础设施软件服务收入扩张'],
    fragility: ['真实突破晚于预期导致预算拖延', '遗留系统切换失败引发回滚'],
    meeting: {
      title: '后量子迁移简报',
      subtitle: '不是要不要迁移，而是谁先把不可切换的部分找出来。',
      pillars: [
        '算法标准接近稳定，但真实瓶颈在硬件模块与流程编排。',
        '监管更关心组织是否具备切换能力，而不是今天是否已全量完成。',
        '迁移优先级将先落在高价值、长寿命密钥资产上。',
      ],
      insights: [
        '先盘点不可替换链路，再决定采购节奏。',
        '安全预算会从项目制转向多年期能力建设。',
      ],
      essentialTruth: '后量子风险的核心不是未来，而是现在的不可迁移性。',
      footnote: '若你只追踪算法标准，会错过真正决定时点的硬件与组织约束。',
    },
  },
  {
    id: 'cbdc-interoperability',
    title: 'CBDC 互操作性框架',
    shortTitle: 'CBDC 互操作',
    categoryId: 'macro',
    categoryLabel: '宏观与政策',
    question: '央行数字货币跨境结算的真正突破口，会先出现在联盟网络还是清算标准？',
    summary:
      '决定采用速度的不是概念创新，而是现有清算体系能否低摩擦接入并承担责任分配。',
    updatedAt: '2026-03-14',
    confidence: '中',
    confidenceScore: 69,
    timeWindow: '中期',
    action: '观察',
    impact: ['战略', '风险'],
    judgments: [
      {
        title: '互操作性会先以有限走廊和特定贸易对为单位落地',
        summary: '早期采用不会是全面替代，而是针对高频、可控的跨境结算场景。',
      },
      {
        title: '治理机制比技术标准更决定可落地性',
        summary: '责任归属、争议处理和数据访问规则才是真正的门槛。',
      },
      {
        title: '商业银行接口层仍将长期存在',
        summary: '短期内不会出现完全绕开中介的广域清算网络，接口层仍是信任承接点。',
      },
    ],
    variables: [
      {
        name: '跨境数据治理协议',
        summary: '隐私、监管穿透与司法协作的边界若不明确，扩容将受阻。',
        direction: '观察',
      },
      {
        name: '贸易结算走廊参与度',
        summary: '只有形成稳定流量，互操作网络才会从试点变成真实基础设施。',
        direction: '上修',
      },
    ],
    conflict: {
      title: '联盟网络先行 vs 标准协议先行',
      summary: '市场仍在争论是先形成封闭联盟再推广，还是先做开放标准再等待生态成熟。',
    },
    evidence: [
      {
        id: 'cb1',
        title: '多边试点清算记录',
        source: '央行联合试点披露',
        sourceLevel: '高',
        quote: '交易效率提升最明显的场景集中在高频贸易结算，而不是普通零售支付。',
        summary: '说明落地先从 B2B 跨境场景开始，而非大范围支付替代。',
        signal: '贸易结算场景先成熟',
        alignment: '支撑“有限走廊先落地”的判断。',
        updatedAt: '2026-03-07',
      },
      {
        id: 'cb2',
        title: '商业银行接口适配报告',
        source: '银行 IT 升级备忘',
        sourceLevel: '中高',
        quote: '真正耗时的部分在于风控、清算、合规报送三层的接口编排。',
        summary: '互操作网络需要银行接口层承担制度和流程转换工作。',
        signal: '银行接口层不可省略',
        alignment: '支撑商业银行长期存在的判断。',
        updatedAt: '2026-03-03',
      },
      {
        id: 'cb3',
        title: '跨境数据共享争议案例',
        source: '政策分析摘要',
        sourceLevel: '中',
        quote: '试点推进放缓更多来自数据访问与审计争议，而不是账本性能问题。',
        summary: '技术不是唯一瓶颈，治理规则才决定能否扩容。',
        signal: '治理障碍大于性能障碍',
        alignment: '强化“治理先于标准”的结论。',
        updatedAt: '2026-02-25',
      },
    ],
    history: [
      {
        id: 'cbh1',
        date: '2026-03-14',
        tag: '判断变化',
        title: '平台将“技术验证”改判为“治理验证”阶段',
        summary: '交互重点从架构图转向责任与争议处理。',
      },
      {
        id: 'cbh2',
        date: '2026-02-12',
        tag: '变量上修',
        title: '贸易走廊的真实交易量出现连续增长',
        summary: '更多试点从演示进入低频真实结算。',
      },
    ],
    signals: [
      {
        name: '试点走廊月交易量',
        value: '$14.2B',
        trend: '+18% / 月',
        status: '变化中',
        region: '亚洲',
      },
      {
        name: '银行接口改造周期',
        value: '7.5 月',
        trend: '-0.6 月 / 季度',
        status: '稳定',
        region: '全球',
      },
    ],
    compareCandidates: ['sovereign-wealth-shift', 'oil-corridor-stress'],
    comparisonAxes: ['清算治理', '跨境监管', '网络效应', '责任分配'],
    upside: ['走廊型网络可快速复制', '接口层服务具备长期收入'],
    fragility: ['政治信任不足', '标准分裂导致生态割裂'],
    meeting: {
      title: 'CBDC 互操作观察',
      subtitle: '互操作的难点不是链，而是谁承担错配与争议的责任。',
      pillars: [
        '落地先从贸易走廊而非零售支付开始。',
        '银行接口层仍是现实世界的信任桥梁。',
        '真正稀缺的是治理与责任分配，不是底层账本性能。',
      ],
      insights: [
        '如果走廊交易量持续增加，商业化价值会先出现。',
        '政策可信度决定能否从试点升级为网络。',
      ],
      essentialTruth: '跨境清算的边界从来不是技术边界，而是制度边界。',
      footnote: '把交易量、接口改造周期和争议处理规则放在一起看，才能判断试点真假。',
    },
  },
  {
    id: 'ai-productivity-stack',
    title: 'AI 对全球生产力的再分配',
    shortTitle: 'AI 生产力重排',
    categoryId: 'technology',
    categoryLabel: '科技与产业',
    question: 'AI 真正会先压缩哪些工作层级，又会在哪些岗位上创造超额溢价？',
    summary:
      '最先被重塑的不是“执行层”本身，而是协调、审校和知识汇总这一整层中间管理结构。',
    updatedAt: '2026-03-19',
    confidence: '中高',
    confidenceScore: 81,
    timeWindow: '中期',
    action: '深挖',
    impact: ['战略', '投资', '风险'],
    judgments: [
      {
        title: '高频知识工作会先经历“中层协调压缩”',
        summary: 'AI 先替代的是跨团队对齐、汇总与初步判断，而不是最终决策角色。',
      },
      {
        title: '“AI 增强型员工”的工资溢价会扩大',
        summary: '具备工作流设计和模型驾驭能力的人，将比普通数字岗位更快获得议价权。',
      },
      {
        title: '企业生产力提升会先表现为周期缩短，而非立即大规模裁员',
        summary: '多数组织先拿到的是交付速度与试错成本优势，人数变化滞后于效率变化。',
      },
    ],
    variables: [
      {
        name: '组织是否重写工作流',
        summary: '如果流程仍围绕人工审校设计，AI 只会增加局部效率而非重构生产率。',
        direction: '观察',
      },
      {
        name: '模型推理成本下降速度',
        summary: '推理成本若持续下降，更多原本不经济的岗位增强会转入可实施阶段。',
        direction: '上修',
      },
    ],
    conflict: {
      title: '岗位压缩先行 vs 产能扩张先行',
      summary: '市场最大的分歧是 AI 会先减少 headcount，还是先释放企业想做却做不起的工作量。',
    },
    evidence: [
      {
        id: 'ai1',
        title: '企业工作流改造项目回顾',
        source: '咨询项目复盘',
        sourceLevel: '高',
        quote: '项目里最快出现变化的岗位不是执行者，而是审批和汇总节点。',
        summary: '组织结构中最容易被压缩的是中间协调层，而非最终签字层。',
        signal: '协调节点效率显著提升',
        alignment: '直接支撑中层协调压缩判断。',
        updatedAt: '2026-03-15',
      },
      {
        id: 'ai2',
        title: '招聘市场薪酬追踪',
        source: '人才平台聚合数据',
        sourceLevel: '中高',
        quote: '同时具备业务理解和 AI 工作流能力的人才，薪酬提升幅度高于普通数字化岗位。',
        summary: '人才市场正在为“AI 增强型员工”单独定价。',
        signal: '新型岗位溢价扩大',
        alignment: '支撑工资溢价扩大结论。',
        updatedAt: '2026-03-08',
      },
      {
        id: 'ai3',
        title: '交付周期数据抽样',
        source: '内部样本库',
        sourceLevel: '中',
        quote: '最先改善的是从需求到版本上线的总周期，而不是固定岗位数量。',
        summary: '组织会先把 AI 用来压缩周转时间，再触及结构性人员问题。',
        signal: '周期缩短先于人数变化',
        alignment: '支持“交付周期先改善”的判断。',
        updatedAt: '2026-03-04',
      },
    ],
    history: [
      {
        id: 'aih1',
        date: '2026-03-19',
        tag: '判断变化',
        title: '报告新增“中层协调压缩”作为核心结论',
        summary: '此前重点是通用效率提升，现在更明确指向组织层级变化。',
      },
      {
        id: 'aih2',
        date: '2026-02-28',
        tag: '变量上修',
        title: '推理成本下行速度快于预期',
        summary: '更多企业开始尝试把 AI 放进非核心但高频流程。',
      },
      {
        id: 'aih3',
        date: '2026-02-07',
        tag: '分歧扩张',
        title: '岗位压缩节奏分化',
        summary: '重流程行业与轻流程行业的采用路径明显不同。',
      },
    ],
    signals: [
      {
        name: '企业交付周期压缩',
        value: '-23%',
        trend: '-6pct / 季度',
        status: '关键',
        region: '全球',
      },
      {
        name: 'AI 增强岗位薪酬溢价',
        value: '+18%',
        trend: '+4pct / 季度',
        status: '变化中',
        region: '北美',
      },
    ],
    compareCandidates: ['post-quantum-security', 'solid-state-battery'],
    comparisonAxes: ['工作流重写', '基础设施门槛', '人才溢价', '组织变革'],
    upside: ['中层协调压缩释放高毛利', 'AI 增强型岗位形成新职业带'],
    fragility: ['流程未重写导致 AI 只停留在工具层', '模型成本下降不及预期'],
    meeting: {
      title: 'AI 生产力提炼',
      subtitle: '组织会先重排流程，再重排岗位。',
      pillars: [
        'AI 先压缩中层协调与审校，不会先替代最终决策者。',
        '推理成本下降会放大“AI 增强型员工”的薪酬溢价。',
        '生产率的第一表现是周期缩短，而不是 headcount 断崖。',
      ],
      insights: [
        '真正的 alpha 在于谁先重写流程，而不是谁先买到模型。',
        '如果企业仍保留旧流程，AI 只会形成局部效率而不是结构性跃迁。',
      ],
      essentialTruth: 'AI 改变的不是岗位总数，而是组织如何组织判断。',
      footnote: '会议中应把交付周期、组织层级和人才溢价放到同一页展示。',
    },
  },
  {
    id: 'solid-state-battery',
    title: '固态电池量产拐点',
    shortTitle: '固态电池',
    categoryId: 'technology',
    categoryLabel: '科技与产业',
    question: '固态电池距离真正大规模商业化，最大的现实瓶颈到底在哪里？',
    summary:
      '真正拖慢行业的不是概念验证，而是制造良率、材料一致性与车规验证之间的联动难题。',
    updatedAt: '2026-03-17',
    confidence: '中高',
    confidenceScore: 76,
    timeWindow: '中期',
    action: '跟踪',
    impact: ['投资', '战略'],
    judgments: [
      {
        title: '半固态会在 24 个月内继续跑赢全固态',
        summary: '它在商业化节奏和制造改造成本之间取得了更现实的平衡。',
      },
      {
        title: '真正决定量产节奏的是良率，而不是单次实验性能',
        summary: '材料实验数据好看，不代表可以进入稳定制造窗口。',
      },
      {
        title: '车规验证会比资本市场预期更慢',
        summary: '汽车厂不会因为材料路线领先就压缩安全验证周期。',
      },
    ],
    variables: [
      {
        name: '量产良率',
        summary: '良率能否稳定站上经济阈值，是判断商业化速度的第一变量。',
        direction: '观察',
      },
      {
        name: '主机厂共同开发深度',
        summary: '如果主机厂提前深度绑定，试产到量产的验证路径会显著缩短。',
        direction: '上修',
      },
    ],
    conflict: {
      title: '技术领先足以拉开差距 vs 制造纪律决定胜负',
      summary: '市场仍在高估材料突破，低估制造工艺和验证纪律的决定性作用。',
    },
    evidence: [
      {
        id: 'ss1',
        title: '试产线良率跟踪',
        source: '供应链深访',
        sourceLevel: '中高',
        quote: '样品性能可观，但跨批次波动仍大，良率稳定性不足。',
        summary: '行业仍卡在从“做得出来”到“持续做得出来”的门槛上。',
        signal: '良率波动高',
        alignment: '直接支撑“良率才是第一变量”的判断。',
        updatedAt: '2026-03-13',
      },
      {
        id: 'ss2',
        title: '主机厂验证计划摘要',
        source: '合作方验证时间表',
        sourceLevel: '中',
        quote: '车规安全验证仍以季度为单位推进，不会因为资本热度明显缩表。',
        summary: '验证周期仍保持审慎节奏，商业化预期需回到现实。',
        signal: '验证周期没有被压缩',
        alignment: '支持“车规验证会慢于预期”的结论。',
        updatedAt: '2026-03-01',
      },
      {
        id: 'ss3',
        title: '半固态装车项目观察',
        source: '行业项目追踪',
        sourceLevel: '高',
        quote: '半固态路线因兼容现有制造体系，拿到了更快的装车节奏。',
        summary: '现实商业化路径更偏向过渡型方案，而非一跳式全固态。',
        signal: '半固态先商业化',
        alignment: '直接支撑第一判断。',
        updatedAt: '2026-02-21',
      },
    ],
    history: [
      {
        id: 'ssh1',
        date: '2026-03-17',
        tag: '判断变化',
        title: '报告把“良率”提升为核心变量 A',
        summary: '产品从技术路线讨论转向制造纪律讨论。',
      },
      {
        id: 'ssh2',
        date: '2026-02-18',
        tag: '变量上修',
        title: '主机厂共同开发数量增加',
        summary: '更多项目从供应商推介转向联合验证。',
      },
    ],
    signals: [
      {
        name: '试产线良率',
        value: '63%',
        trend: '+4pct / 月',
        status: '变化中',
        region: '东亚',
      },
      {
        name: '半固态装车项目数',
        value: '11',
        trend: '+3 / 季度',
        status: '关键',
        region: '全球',
      },
    ],
    compareCandidates: ['ai-productivity-stack', 'post-quantum-security'],
    comparisonAxes: ['量产门槛', '验证周期', '制造纪律', '资本预期'],
    upside: ['半固态过渡路线先受益', '主机厂绑定加速验证'],
    fragility: ['良率迟迟不过阈值', '资本市场过度前置定价'],
    meeting: {
      title: '固态电池提炼',
      subtitle: '真正的拐点不是实验室突破，而是制造良率跨过经济线。',
      pillars: [
        '半固态在未来两年仍是更现实的商业化方案。',
        '良率比单次性能更值得盯。',
        '车规验证不会被资本市场情绪轻易压缩。',
      ],
      insights: [
        '真正的分歧在于市场到底高估了材料还是低估了制造。',
        '若主机厂继续深度绑定，验证节奏会先于市场预期改善。',
      ],
      essentialTruth: '量产不是把技术做出来，而是把纪律做进去。',
      footnote: '建议在会中追踪良率、装车项目数和验证周期三条线。',
    },
  },
  {
    id: 'luxury-demand-fracture',
    title: '奢侈品需求分层与价格带断层',
    shortTitle: '奢侈品分层',
    categoryId: 'consumer',
    categoryLabel: '品牌与消费',
    question: '全球奢侈品品牌的健康度，是否正在从宏观复苏叙事转向价格带断层叙事？',
    summary:
      '高端品牌并未普遍走弱，但中高价格带开始同时承受中国恢复不及预期与欧美谨慎消费的双重挤压。',
    updatedAt: '2026-03-13',
    confidence: '中高',
    confidenceScore: 73,
    timeWindow: '短期',
    action: '跟踪',
    impact: ['品牌', '投资'],
    judgments: [
      {
        title: '品牌表现差异越来越来自客群结构，而不是地区单一因素',
        summary: '同样面向中国消费者的品牌，恢复速度也因客群和价格带而显著分化。',
      },
      {
        title: '中高价格带最容易出现渠道折价与库存压力',
        summary: '它既不够稀缺，也缺乏真正的大众规模，最容易在需求波动中受伤。',
      },
      {
        title: '体验型高端消费的韧性强于纯商品型提价逻辑',
        summary: '场景、服务和稀缺叙事正在比单纯涨价更能保护品牌毛利。',
      },
    ],
    variables: [
      {
        name: '中国高净值消费恢复节奏',
        summary: '这仍是行业判断的最大外生变量，但已不再是唯一变量。',
        direction: '观察',
      },
      {
        name: '欧美渠道库存健康度',
        summary: '库存若继续承压，价格带断层会从利润端进一步传导到品牌势能。',
        direction: '承压',
      },
    ],
    conflict: {
      title: '等待中国恢复 vs 提前接受价格带重构',
      summary: '行业当前最大的分歧是把疲弱看成周期噪音，还是结构性价格带重排。',
    },
    evidence: [
      {
        id: 'lx1',
        title: '欧洲门店客流与客单价抽样',
        source: '奢侈品零售跟踪',
        sourceLevel: '中高',
        quote: '高净值客群客单价仍稳，但中高客单价订单恢复最慢。',
        summary: '品牌分层来自客群结构，而不仅是地区景气差异。',
        signal: '中高价格带承压',
        alignment: '支撑价格带断层判断。',
        updatedAt: '2026-03-06',
      },
      {
        id: 'lx2',
        title: '北美渠道库存周转观察',
        source: '渠道商访谈',
        sourceLevel: '中',
        quote: '折扣商品集中在中高价位，真正头部 SKU 维持稳定。',
        summary: '库存压力优先集中在中高价格带而非顶级产品。',
        signal: '渠道折价集中出现',
        alignment: '直接支撑第二判断。',
        updatedAt: '2026-03-02',
      },
      {
        id: 'lx3',
        title: '高端体验类消费收入跟踪',
        source: '行业公司披露',
        sourceLevel: '高',
        quote: '体验型业务的复购与客单韧性高于纯商品业务。',
        summary: '高端消费的护城河正从提价转向服务体验和身份稀缺性。',
        signal: '体验型韧性更强',
        alignment: '强化第三判断。',
        updatedAt: '2026-02-24',
      },
    ],
    history: [
      {
        id: 'lxh1',
        date: '2026-03-13',
        tag: '判断变化',
        title: '核心分歧从“中国修复”切换为“价格带断层”',
        summary: '产品对行业叙事的重心发生了明确变化。',
      },
      {
        id: 'lxh2',
        date: '2026-02-22',
        tag: '变量承压',
        title: '欧美渠道库存健康度下修',
        summary: '库存去化速度不及预期，折扣风险增加。',
      },
    ],
    signals: [
      {
        name: '中高价格带折扣率',
        value: '14%',
        trend: '+3pct / 季度',
        status: '关键',
        region: '欧美',
      },
      {
        name: '体验型业务复购率',
        value: '61%',
        trend: '+2pct / 季度',
        status: '稳定',
        region: '全球',
      },
    ],
    compareCandidates: ['sovereign-wealth-shift', 'oil-corridor-stress'],
    comparisonAxes: ['客群分层', '价格带断层', '渠道库存', '体验溢价'],
    upside: ['高端体验型品牌继续扩张', '客群极化带来头部集中'],
    fragility: ['中高价位库存出清拖长', '中国高净值消费恢复继续弱于预期'],
    meeting: {
      title: '奢侈品健康度更新',
      subtitle: '行业的问题不再只是中国复苏，而是价格带本身正在断层。',
      pillars: [
        '品牌分化来自客群结构，而不是单一地区因素。',
        '中高价格带最脆弱。',
        '体验型高端消费比单纯提价更能保护毛利。',
      ],
      insights: [
        '如果库存继续在中高价位堆积，品牌势能会被折扣持续侵蚀。',
        '头部品牌的稀缺性和服务场景仍有护城河。',
      ],
      essentialTruth: '奢侈品的关键不再是涨价能力，而是筛选客群的能力。',
      footnote: '建议将渠道折扣率和体验型复购率放在同一页比较。',
    },
  },
  {
    id: 'oil-corridor-stress',
    title: '中东航运走廊压力与油价含义',
    shortTitle: '航运走廊压力',
    categoryId: 'geopolitics',
    categoryLabel: '地缘与能源',
    question: '中东局势升级对油价意味着什么，市场是否低估了航运与保险的滞后传导？',
    summary:
      '市场最容易盯住现货价格，却低估了航运保险、绕航时间和库存安全边际对后续价格的影响。',
    updatedAt: '2026-03-18',
    confidence: '高',
    confidenceScore: 84,
    timeWindow: '短期',
    action: '准备',
    impact: ['风险', '投资', '战略'],
    judgments: [
      {
        title: '航运与保险成本会先于现货价格形成持续压力',
        summary: '真正先变化的是运输链条成本，而不是期货盘面上的一次性脉冲。',
      },
      {
        title: '库存安全边际不足的地区会更早感受到二次冲击',
        summary: '若库存回补不足，绕航和延迟将转化为区域性的供给紧张。',
      },
      {
        title: '能源价格的二次传导会先进入化工与航运，而不是全面通胀',
        summary: '市场影响将先从特定行业扩散，而非立即成为宏观级别再通胀。',
      },
    ],
    variables: [
      {
        name: '绕航持续时间',
        summary: '如果绕航从天数级别变成周数级别，运输成本曲线会重新抬升。',
        direction: '上修',
      },
      {
        name: '区域库存覆盖天数',
        summary: '库存安全垫越薄，现货价格越容易出现滞后式跳升。',
        direction: '承压',
      },
    ],
    conflict: {
      title: '短期噪音 vs 结构性风险溢价回归',
      summary: '市场仍在争论当前是否只是情绪扰动，还是能源链条重新要求更高风险补偿。',
    },
    evidence: [
      {
        id: 'oc1',
        title: '航运保险费率跟踪',
        source: '海运保险市场简报',
        sourceLevel: '高',
        quote: '费率抬升和保额限制先于油价本身出现，并持续时间更长。',
        summary: '风险溢价先在运输端定价，说明链条成本已开始重估。',
        signal: '运输端率先上行',
        alignment: '直接支撑第一判断。',
        updatedAt: '2026-03-14',
      },
      {
        id: 'oc2',
        title: '库存覆盖天数抽样',
        source: '能源咨询追踪',
        sourceLevel: '中高',
        quote: '部分地区库存恢复仍低于上一轮冲突窗口期。',
        summary: '库存回补不足意味着延迟成本更容易转成价格压力。',
        signal: '库存安全垫偏薄',
        alignment: '支撑第二判断。',
        updatedAt: '2026-03-09',
      },
      {
        id: 'oc3',
        title: '化工品价格同步观察',
        source: '产业链价格数据库',
        sourceLevel: '中',
        quote: '化工链条和航运价格对成本变化反应更快，而核心通胀尚未同步。',
        summary: '二次传导先在行业层发生，宏观层仍有时滞。',
        signal: '行业先感受成本冲击',
        alignment: '支撑第三判断。',
        updatedAt: '2026-03-05',
      },
    ],
    history: [
      {
        id: 'och1',
        date: '2026-03-18',
        tag: '判断变化',
        title: '主结论从“油价波动”升级为“运输链重估”',
        summary: '新增了保险、绕航与库存三条二次传导线。',
      },
      {
        id: 'och2',
        date: '2026-02-23',
        tag: '变量上修',
        title: '绕航持续时间预期被再次上调',
        summary: '航运公司开始调整长期排班。',
      },
    ],
    signals: [
      {
        name: '关键航线保险费率',
        value: '+37%',
        trend: '+11pct / 月',
        status: '关键',
        region: '中东',
      },
      {
        name: '区域库存覆盖天数',
        value: '34 天',
        trend: '-3 天 / 月',
        status: '变化中',
        region: '亚洲',
      },
    ],
    compareCandidates: ['sovereign-wealth-shift', 'luxury-demand-fracture'],
    comparisonAxes: ['运输链成本', '库存安全垫', '风险溢价', '二次传导'],
    upside: ['运输与保险服务商受益', '能源相关对冲需求增强'],
    fragility: ['局势快速缓和导致风险溢价回吐', '库存补充速度快于预期'],
    meeting: {
      title: '航运走廊压力',
      subtitle: '风险首先在运输链上被定价，然后才进入油价。',
      pillars: [
        '航运保险和绕航成本是第一层冲击。',
        '库存覆盖天数低的地区更容易遭遇二次价格跳升。',
        '行业级成本传导会早于宏观通胀扩散。',
      ],
      insights: [
        '关注运输端和库存端，往往比盯住现货盘面更早看到变化。',
        '如果绕航持续时间继续拉长，风险溢价将更难回落。',
      ],
      essentialTruth: '油价只是结果，运输链才是前因。',
      footnote: '会议中建议把保险费率、库存覆盖天数和化工价格放在一页时间轴里。',
    },
  },
]

export const topicById = Object.fromEntries(
  topicList.map((topic) => [topic.id, topic]),
) as Record<string, Topic>

export const defaultWatchlist = [
  'sovereign-wealth-shift',
  'ai-productivity-stack',
  'oil-corridor-stress',
]

export const defaultComparePair: [string, string] = [
  'sovereign-wealth-shift',
  'oil-corridor-stress',
]
