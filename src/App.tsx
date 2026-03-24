import {
  createContext,
  startTransition,
  type Dispatch,
  type FormEvent,
  type ReactNode,
  type SetStateAction,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { HashRouter, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { BookOpen, Bot, History, Send, Settings2, ShieldCheck, Sparkles } from 'lucide-react'
import { topicById, topicList } from './data'
import {
  defaultSearchSettings,
  generateResearchDraft,
  type ApiTestResult,
  type DraftVariable,
  type ResearchDraft,
  type SearchSettings,
  testLlmSettings,
  testSearchSettings,
} from './lib/research'
import {
  startNativeBackgroundTask,
  stopNativeBackgroundTask,
  updateNativeBackgroundTask,
} from './lib/backgroundTask'

interface LabSession {
  question: string
  lens: string
  windowDays: string
  matchedTopicId: string
  draft: ResearchDraft | null
  lastUpdatedAt: string | null
  errorMessage: string | null
}

interface ReportHistoryItem {
  id: string
  question: string
  lens: string
  windowDays: string
  topicId: string
  draft: ResearchDraft
  createdAt: string
}

interface NotebookEntry {
  id: string
  title: string
  body: string
  linkedReportId: string | null
  updatedAt: string
  createdAt: string
}

type ResearchTaskStatus = 'queued' | 'preparing' | 'searching' | 'synthesizing' | 'completed' | 'failed'

interface ResearchTask {
  id: string
  question: string
  lens: string
  windowDays: string
  status: ResearchTaskStatus
  statusText: string
  topicId: string | null
  draft: ResearchDraft | null
  errorMessage: string | null
  createdAt: string
  updatedAt: string
}

interface AppStore {
  searchSettings: SearchSettings
  setSearchSettings: Dispatch<SetStateAction<SearchSettings>>
  labSession: LabSession
  setLabSession: Dispatch<SetStateAction<LabSession>>
  reportHistory: ReportHistoryItem[]
  saveReportHistory: (item: Omit<ReportHistoryItem, 'id' | 'createdAt'>) => string
  notebookEntries: NotebookEntry[]
  setNotebookEntries: Dispatch<SetStateAction<NotebookEntry[]>>
  researchTasks: ResearchTask[]
  setResearchTasks: Dispatch<SetStateAction<ResearchTask[]>>
}

const STORAGE_KEYS = {
  searchSettings: 'quintessence.search-settings',
  labSession: 'quintessence.lab-session',
  reportHistory: 'quintessence.report-history',
  notebookEntries: 'quintessence.notebook-entries',
  researchTasks: 'quintessence.research-tasks',
}

const APP_VERSION = '1.0'
const APP_NAME = 'Quintessence'
const INITIAL_LAB_SESSION: LabSession = {
  question: '',
  lens: '',
  windowDays: '90',
  matchedTopicId: topicList[0].id,
  draft: null,
  lastUpdatedAt: null,
  errorMessage: null,
}

const AppStoreContext = createContext<AppStore | null>(null)

const NAV_ITEMS = [
  { to: '/lab', label: '工作台', hint: '研究与生成', icon: Bot },
  { to: '/notebook', label: '笔记库', hint: '整理与沉淀', icon: BookOpen },
  { to: '/settings', label: '设置', hint: '接口与模型', icon: Settings2 },
] as const

function useStoredState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = window.localStorage.getItem(key)
      return stored ? (JSON.parse(stored) as T) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue] as const
}

function useAppStore() {
  const context = useContext(AppStoreContext)
  if (!context) throw new Error('App store is unavailable.')
  return context
}

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(' ')
}

function safeText(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback
}

function safeStringArray(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

function safeJudgments(value: unknown): ResearchDraft['judgments'] {
  return Array.isArray(value)
    ? value
        .map((item) => ({
          title: safeText((item as { title?: unknown })?.title),
          summary: safeText((item as { summary?: unknown })?.summary),
        }))
        .filter((item) => item.title && item.summary)
    : []
}

function safeVariables(value: unknown): ResearchDraft['variables'] {
  return Array.isArray(value)
    ? value
        .map((item) => {
          const direction = safeText((item as { direction?: unknown })?.direction)
          const normalizedDirection: DraftVariable['direction'] =
            direction === 'up' || direction === 'watch' || direction === 'risk' ? direction : 'watch'
          return {
            name: safeText((item as { name?: unknown })?.name),
            direction: normalizedDirection,
            summary: safeText((item as { summary?: unknown })?.summary),
          }
        })
        .filter((item) => item.name && item.summary)
    : []
}

function safeBlindSpots(value: unknown): ResearchDraft['blindSpots'] {
  return Array.isArray(value)
    ? value
        .map((item) => ({
          title: safeText((item as { title?: unknown })?.title),
          summary: safeText((item as { summary?: unknown })?.summary),
          whyItMatters: safeText((item as { whyItMatters?: unknown })?.whyItMatters),
        }))
        .filter((item) => item.title && item.summary && item.whyItMatters)
    : []
}

function safeSourceClusters(value: unknown): ResearchDraft['sourceClusters'] {
  return Array.isArray(value)
    ? value
        .map((item) => ({
          title: safeText((item as { title?: unknown })?.title),
          summary: safeText((item as { summary?: unknown })?.summary),
          urls: safeStringArray((item as { urls?: unknown })?.urls),
        }))
        .filter((item) => item.title && item.summary && item.urls.length)
    : []
}

function sanitizeDraft(draft: ResearchDraft | null): ResearchDraft | null {
  if (!draft) return null

  return {
    ...draft,
    kicker: safeText(draft.kicker),
    title: safeText(draft.title),
    summary: safeText(draft.summary),
    essence: {
      title: safeText(draft.essence?.title, '事件本质'),
      summary: safeText(draft.essence?.summary, '当前暂无可展示的本质摘要。'),
    },
    judgments: safeJudgments(draft.judgments),
    variables: safeVariables(draft.variables),
    conflict: {
      title: safeText(draft.conflict?.title, '核心分歧'),
      summary: safeText(draft.conflict?.summary, '当前暂无可展示的核心分歧。'),
    },
    blindSpots: safeBlindSpots(draft.blindSpots),
    searchBrief: {
      rewrittenQuestion: draft.searchBrief?.rewrittenQuestion ?? draft.title ?? '',
      questionType: draft.searchBrief?.questionType ?? '',
      needsAcademicSupport: Boolean(draft.searchBrief?.needsAcademicSupport),
      academicReason: draft.searchBrief?.academicReason ?? '',
      searchQueries: Array.isArray(draft.searchBrief?.searchQueries) ? draft.searchBrief.searchQueries : [],
      searchFocus: Array.isArray(draft.searchBrief?.searchFocus) ? draft.searchBrief.searchFocus : [],
      searchNotes: Array.isArray(draft.searchBrief?.searchNotes) ? draft.searchBrief.searchNotes : [],
    },
    providerLabels: Array.isArray(draft.providerLabels) ? draft.providerLabels : [],
    evidence: Array.isArray(draft.evidence) ? draft.evidence : [],
    topTerms: Array.isArray(draft.topTerms) ? draft.topTerms : [],
    sourceClusters: safeSourceClusters(draft.sourceClusters),
    credibilitySummary: safeText(draft.credibilitySummary, '当前暂无可展示的可信度分析。'),
    debugNotes: Array.isArray(draft.debugNotes) ? draft.debugNotes : [],
  }
}

function sanitizeLabSession(session: LabSession): LabSession {
  return {
    ...INITIAL_LAB_SESSION,
    ...session,
    draft: sanitizeDraft(session?.draft ?? null),
    errorMessage: session?.errorMessage ?? null,
  }
}

function sanitizeReportHistory(history: ReportHistoryItem[]) {
  return Array.isArray(history)
    ? history.map((item) => ({
        ...item,
        draft: sanitizeDraft(item.draft)!,
      }))
    : []
}

function sanitizeNotebookEntries(entries: NotebookEntry[]) {
  return Array.isArray(entries)
    ? entries.map((item) => ({
        ...item,
      }))
    : []
}

function sanitizeResearchTasks(tasks: ResearchTask[]) {
  return Array.isArray(tasks)
    ? tasks.map((item) => ({
        ...item,
        draft: sanitizeDraft(item.draft ?? null),
        errorMessage: item.errorMessage ?? null,
      }))
    : []
}

function inferTopicFromQuestion(question: string) {
  const normalized = question.trim().toLowerCase()
  if (!normalized) return null
  const scored = topicList
    .map((topic) => ({
      topic,
      score: `${topic.title} ${topic.shortTitle} ${topic.question}`.toLowerCase().split(/\s+/)
        .reduce((sum, token) => sum + (token && normalized.includes(token) ? 1 : 0), 0),
    }))
    .sort((left, right) => right.score - left.score)

  return scored[0] && scored[0].score >= 2 ? scored[0].topic : null
}

function App() {
  const [searchSettings, setSearchSettings] = useStoredState<SearchSettings>(STORAGE_KEYS.searchSettings, defaultSearchSettings)
  const [labSession, setLabSession] = useStoredState<LabSession>(STORAGE_KEYS.labSession, INITIAL_LAB_SESSION)
  const [reportHistory, setReportHistory] = useStoredState<ReportHistoryItem[]>(STORAGE_KEYS.reportHistory, [])
  const [notebookEntries, setNotebookEntries] = useStoredState<NotebookEntry[]>(STORAGE_KEYS.notebookEntries, [])
  const [researchTasks, setResearchTasks] = useStoredState<ResearchTask[]>(STORAGE_KEYS.researchTasks, [])
  const [isBooting, setIsBooting] = useState(true)

  useEffect(() => {
    setSearchSettings((current) => ({ ...defaultSearchSettings, ...current }))
  }, [setSearchSettings])

  useEffect(() => {
    setLabSession((current) => sanitizeLabSession(current))
  }, [setLabSession])

  useEffect(() => {
    setReportHistory((current) => sanitizeReportHistory(current))
  }, [setReportHistory])

  useEffect(() => {
    setNotebookEntries((current) => sanitizeNotebookEntries(current))
  }, [setNotebookEntries])

  useEffect(() => {
    setResearchTasks((current) => sanitizeResearchTasks(current))
  }, [setResearchTasks])

  useEffect(() => {
    const handle = window.setTimeout(() => setIsBooting(false), 1350)
    return () => window.clearTimeout(handle)
  }, [])

  const store = useMemo<AppStore>(() => ({
    searchSettings,
    setSearchSettings,
    labSession,
    setLabSession,
    reportHistory,
    saveReportHistory: (item) => {
      const id = `${Date.now()}`
      setReportHistory((current) => [{
        ...item,
        draft: sanitizeDraft(item.draft)!,
        id,
        createdAt: new Date().toISOString(),
      }, ...current].slice(0, 30))
      return id
    },
    notebookEntries,
    setNotebookEntries,
    researchTasks,
    setResearchTasks,
  }), [labSession, notebookEntries, reportHistory, researchTasks, searchSettings, setLabSession, setNotebookEntries, setReportHistory, setResearchTasks, setSearchSettings])

  return (
    <HashRouter>
      <AppStoreContext.Provider value={store}>
        {isBooting ? <LaunchSplash /> : null}
        <Shell />
      </AppStoreContext.Provider>
    </HashRouter>
  )
}

function Shell() {
  return (
    <div className="app-shell">
      <DesktopSidebarPanel />
      <div className="shell-content">
        <DesktopHeader />
        <main className="shell-main">
          <Routes>
            <Route path="/lab" element={<LabPage />} />
            <Route path="/notebook" element={<NotebookPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/lab" replace />} />
          </Routes>
        </main>
      </div>
      <MobileBottomNav />
    </div>
  )
}

function AppHeader() {
  const location = useLocation()
  const title = location.pathname.startsWith('/settings')
    ? '设置'
    : location.pathname.startsWith('/notebook')
      ? '笔记本'
      : '蒸馏炉'

  return (
    <header className="app-header">
      <div className="app-header__brand">
        <span className="icon-button icon-button--static"><Bot size={18} /></span>
        <div>
          <p className="eyebrow">Quintessence</p>
          <h1 className="brand-title">{title}</h1>
        </div>
      </div>
    </header>
  )
}

function BottomNav() {
  return (
    <nav className="bottom-nav">
      <NavLink to="/lab" className={({ isActive }) => cx('bottom-nav__item', isActive && 'is-active')}>
        <Bot size={18} />
        <span>蒸馏炉</span>
      </NavLink>
      <NavLink to="/notebook" className={({ isActive }) => cx('bottom-nav__item', isActive && 'is-active')}>
        <BookOpen size={18} />
        <span>笔记本</span>
      </NavLink>
      <NavLink to="/settings" className={({ isActive }) => cx('bottom-nav__item', isActive && 'is-active')}>
        <Settings2 size={18} />
        <span>设置</span>
      </NavLink>
    </nav>
  )
}

void AppHeader
void BottomNav

function DesktopHeader() {
  const location = useLocation()
  const title = location.pathname.startsWith('/settings')
    ? '设置中心'
    : location.pathname.startsWith('/notebook')
      ? '研究笔记'
      : '研究工作台'
  const subtitle = location.pathname.startsWith('/settings')
    ? '管理搜索、模型和接口配置'
    : location.pathname.startsWith('/notebook')
      ? '整理报告、记录判断与后续动作'
      : '输入问题，生成适合桌面端阅读的研究输出'

  return (
    <header className="app-header">
      <div className="app-header__brand">
        <span className="icon-button icon-button--static"><Bot size={18} /></span>
        <div>
          <p className="eyebrow">{APP_NAME}</p>
          <h1 className="brand-title">{title}</h1>
          <p className="app-header__subtitle">{subtitle}</p>
        </div>
      </div>
      <div className="app-header__actions">
        <span className="meta-pill">桌面版</span>
        <span className="meta-pill">v{APP_VERSION}</span>
      </div>
    </header>
  )
}

function DesktopSidebarPanel() {
  return (
    <aside className="desktop-sidebar">
      <div className="desktop-sidebar__brand">
        <span className="icon-button icon-button--static"><Sparkles size={18} /></span>
        <div>
          <p className="eyebrow">AI Research Desk</p>
          <strong>{APP_NAME}</strong>
        </div>
      </div>

      <nav className="desktop-nav">
        {NAV_ITEMS.map(({ to, label, hint, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => cx('desktop-nav__item', isActive && 'is-active')}>
            <span className="desktop-nav__icon"><Icon size={18} /></span>
            <span className="desktop-nav__copy">
              <strong>{label}</strong>
              <span>{hint}</span>
            </span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

function MobileBottomNav() {
  return (
    <nav className="bottom-nav">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => cx('bottom-nav__item', isActive && 'is-active')}>
          <Icon size={18} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

function LaunchSplash() {
  return (
    <div className="launch-splash" aria-live="polite" aria-label="应用正在启动">
      <div className="launch-splash__orb" />
      <div className="launch-splash__content">
        <p className="eyebrow eyebrow--gold">Desktop Launch</p>
        <h1>{APP_NAME}</h1>
        <p>正在初始化桌面工作区、恢复本地数据并加载研究界面。</p>
        <div className="launch-splash__bar">
          <span />
        </div>
      </div>
    </div>
  )
}

function LabPage() {
  const { searchSettings, labSession, setLabSession, reportHistory, saveReportHistory, notebookEntries, setNotebookEntries, setResearchTasks } = useAppStore()
  const [isLoading, setIsLoading] = useState(false)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)

  const updateLabSession = (patch: Partial<LabSession>) => {
    setLabSession((current) => ({ ...current, ...patch }))
  }

  const updateTask = (taskId: string, patch: Partial<ResearchTask>) => {
    setResearchTasks((current) => current.map((item) => item.id === taskId ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item))
  }

  const handleGenerate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsLoading(true)
    const inferredTopic = inferTopicFromQuestion(labSession.question)
    const topic = inferredTopic ?? topicList[0]
    const taskId = `${Date.now()}`
    const task: ResearchTask = {
      id: taskId,
      question: labSession.question,
      lens: labSession.lens,
      windowDays: labSession.windowDays,
      status: 'queued',
      statusText: '任务已创建，准备开始。',
      topicId: topic.id,
      draft: null,
      errorMessage: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setResearchTasks((current) => [task, ...current].slice(0, 20))
    try {
      await startNativeBackgroundTask('Quintessence 任务运行中', '正在生成研究报告，请尽量保持应用可用。')
      const draft = sanitizeDraft(await generateResearchDraft({
        topic,
        question: labSession.question,
        lens: labSession.lens,
        windowText: `${labSession.windowDays || '90'} 天`,
        searchSettings,
        onProgress: async (stage, detail) => {
          updateTask(taskId, {
            status: stage as ResearchTaskStatus,
            statusText: detail,
          })
          await updateNativeBackgroundTask('Quintessence 任务运行中', detail)
        },
      }))!

      startTransition(() => {
        updateLabSession({
          matchedTopicId: topic.id,
          draft,
          lastUpdatedAt: new Date().toISOString(),
          errorMessage: null,
        })
        updateTask(taskId, {
          status: 'completed',
          statusText: '任务已完成',
          draft,
          errorMessage: null,
        })
        saveReportHistory({
          question: labSession.question,
          lens: labSession.lens,
          windowDays: labSession.windowDays,
          topicId: topic.id,
          draft,
        })
        setIsLoading(false)
      })
      await stopNativeBackgroundTask()
    } catch (error) {
      updateLabSession({
        matchedTopicId: topic.id,
        draft: null,
        errorMessage: error instanceof Error ? error.message : '本次报告生成失败。',
      })
      updateTask(taskId, {
        status: 'failed',
        statusText: '任务失败',
        errorMessage: error instanceof Error ? error.message : '本次报告生成失败。',
      })
      setIsLoading(false)
      await stopNativeBackgroundTask()
    }
  }

  const createNotebookFromReport = () => {
    const safeDraft = sanitizeDraft(labSession.draft)
    if (!safeDraft) return
    const entry: NotebookEntry = {
      id: `${Date.now()}`,
      title: safeDraft.title || '未命名笔记',
      body: `${safeDraft.summary}\n\n事件本质：${safeDraft.essence.summary}`,
      linkedReportId: labSession.lastUpdatedAt,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setNotebookEntries((current) => [entry, ...current])
  }

  const recentNotes = notebookEntries.slice(0, 3)

  return (
    <div className="page">
      <section className="report-hero">
        <div>
          <p className="eyebrow eyebrow--gold">蒸馏报告</p>
        </div>
        <div className="utility-card utility-card--compact">
          <Bot size={18} />
          <strong>当前流程</strong>
          <span>用户输入后会先由大模型改写搜索提示词，再把结果交给秘塔和默认信源做交叉检索，最后生成 1-3-2-1 报告。</span>
        </div>
      </section>

      <section className="split-section">
        <form className="note-card" onSubmit={handleGenerate}>
          <label className="field">
            你的问题
            <textarea value={labSession.question} onChange={(event) => updateLabSession({ question: event.target.value })} placeholder="例如：如果我下周要汇报 AI Agent 落地节奏，现在最值得追踪的变量是什么？" />
          </label>
          <div className="comparison-grid comparison-grid--tight">
            <label className="field">
              使用场景
              <input value={labSession.lens} onChange={(event) => updateLabSession({ lens: event.target.value })} placeholder="输入这份报告的使用场景" />
            </label>
            <label className="field">
              时间窗口（天）
              <input inputMode="numeric" value={labSession.windowDays} onChange={(event) => updateLabSession({ windowDays: event.target.value.replace(/[^\d]/g, '') })} placeholder="90" />
            </label>
          </div>
          <div className="action-strip">
            <button type="submit" className="primary-button primary-button--wide">
              <Send size={16} />
              {isLoading ? '正在检索并生成报告...' : '生成蒸馏报告'}
            </button>
            <button type="button" className="secondary-button history-toggle" onClick={() => setIsHistoryOpen((current) => !current)}>
              <History size={16} />
              历史问题
            </button>
          </div>
          {isHistoryOpen && (
            <div className="section">
              <SectionHeader title="历史问题" />
              <div className="stack">
                {reportHistory.length ? reportHistory.map((item) => (
                  <article key={item.id} className="history-card">
                    <div className="history-card__body">
                      <p className="eyebrow">{formatDateTime(item.createdAt)}</p>
                      <strong>{item.question || '未命名问题'}</strong>
                      <p className="muted">主题：{topicById[item.topicId]?.shortTitle ?? item.topicId}</p>
                    </div>
                    <button type="button" className="secondary-button" onClick={() => setLabSession({
                      question: item.question,
                      lens: item.lens,
                      windowDays: item.windowDays,
                      matchedTopicId: item.topicId,
                      draft: item.draft,
                      lastUpdatedAt: item.createdAt,
                      errorMessage: null,
                    })}>恢复</button>
                  </article>
                )) : <article className="empty-card"><Sparkles size={18} /><p>还没有历史问题。</p></article>}
              </div>
            </div>
          )}
        </form>

        <div className="section">
          <SectionHeader title="1-3-2-1 报告" action={labSession.draft ? <button type="button" className="secondary-button" onClick={createNotebookFromReport}>写入笔记本</button> : undefined} />
          {labSession.draft ? (
            <ReportView draft={labSession.draft} />
          ) : labSession.errorMessage ? (
            <article className="report-card report-card--warning"><p className="eyebrow">生成失败</p><h3>本次没有输出报告</h3><p>{labSession.errorMessage}</p></article>
          ) : (
            <article className="empty-card"><Sparkles size={18} /><p>生成后这里会显示新的 1-3-2-1 报告。</p></article>
          )}
        </div>
      </section>

      <section className="section">
        <SectionHeader title="笔记模块" action={labSession.draft ? <button type="button" className="secondary-button" onClick={createNotebookFromReport}>从当前报告写入笔记</button> : undefined} />
        <div className="comparison-grid comparison-grid--tight">
          <article className="note-card">
            <p className="eyebrow">报告入口</p>
            <h3>{labSession.draft ? '将当前 1-3-2-1 报告写入笔记本' : '先生成一份报告'}</h3>
            <p>{labSession.draft ? '会把报告标题、摘要和事件本质写入笔记，方便后续整理。' : '笔记模块会在你生成报告后，提供一键写入笔记入口。'}</p>
            <button type="button" className="primary-button primary-button--wide" onClick={createNotebookFromReport} disabled={!labSession.draft}>写入笔记本</button>
          </article>
          <article className="note-card">
            <p className="eyebrow">笔记预览</p>
            <h3>最近 3 篇笔记</h3>
            <div className="stack">
              {recentNotes.length ? recentNotes.map((item: NotebookEntry) => (
                <article key={item.id} className="note-preview">
                  <div className="history-card__body">
                    <strong>{item.title || '未命名笔记'}</strong>
                    <p className="muted">{item.body || '这篇笔记还没有内容。'}</p>
                    <p className="eyebrow">{formatDateTime(item.updatedAt)}</p>
                  </div>
                </article>
              )) : <article className="empty-card"><Sparkles size={18} /><p>还没有笔记，可以先从报告写入一篇。</p></article>}
            </div>
          </article>
        </div>
      </section>
    </div>
  )
}

function ReportView({ draft }: { draft: ResearchDraft }) {
  const safeDraft = sanitizeDraft(draft)
  if (!safeDraft) {
    return <article className="report-card report-card--warning"><p>报告数据不可用。</p></article>
  }

  return (
    <article className="draft-card">
      <p className="eyebrow">{safeDraft.kicker}</p>
      <h3>{safeDraft.title}</h3>
      <p>{safeDraft.summary}</p>
      <div className="meta-row">
        <MetaPill label={`${safeDraft.synthesisMode === 'llm' ? 'LLM 驱动' : '检索整理'} / ${safeDraft.resultCount} 条`} />
        <MetaPill label={`${safeDraft.providerLabels.length} 个来源`} />
      </div>

      <section className="section section--inner">
        <SectionHeader title="搜索提示词" />
        <article className="report-card">
          <h3>{safeDraft.searchBrief.rewrittenQuestion}</h3>
          <p>{(safeDraft.searchBrief.searchFocus ?? []).join(' / ')}</p>
          <div className="chip-row">{(safeDraft.searchBrief.searchQueries ?? []).map((item) => <span key={item} className="analysis-chip">{item}</span>)}</div>
          <p className="muted">{`问题类型：${safeDraft.searchBrief.questionType || '未分类'}`}</p>
          <p className="muted">{safeDraft.searchBrief.needsAcademicSupport ? `学术补充：需要，原因：${safeDraft.searchBrief.academicReason || '未说明'}` : '学术补充：不需要，优先互联网最新事实'}</p>
          <p className="muted">本次检索词由大模型直接生成。</p>
        </article>
      </section>

      <section className="section section--inner">
        <SectionHeader title="1-3-2-1 报告" />
        <div className="report-321-grid">
          <article className="report-card report-card--accent"><p className="eyebrow">1 / 结论</p><h3>{safeDraft.essence.title}</h3><p>{safeDraft.essence.summary}</p></article>
          {safeDraft.judgments.map((item, index) => <article key={item.title} className="report-card"><p className="eyebrow">3 / 判断 {index + 1}</p><h3>{item.title}</h3><p>{item.summary}</p></article>)}
          {safeDraft.variables.map((item, index) => <article key={item.name} className="report-card"><p className="eyebrow">2 / 关键变量 {index + 1}</p><h3>{item.name}</h3><p>{item.summary}</p><span className={`direction-pill direction-pill--${item.direction}`}>{formatVariableDirection(item)}</span></article>)}
          <article className="report-card report-card--accent"><p className="eyebrow">1 / 核心冲突点</p><h3>{safeDraft.conflict.title}</h3><p>{safeDraft.conflict.summary}</p></article>
        </div>
      </section>

      <section className="section section--inner">
        <SectionHeader title="可信度分析" />
        <article className="report-card report-card--accent"><p>{safeDraft.credibilitySummary}</p></article>
        <div className="stack">
          {safeDraft.blindSpots.map((item) => <article key={item.title} className="bullet-card bullet-card--insight"><ShieldCheck size={16} /><div className="bullet-card__body"><strong>{item.title}</strong><p>{item.summary}</p><p className="muted">{item.whyItMatters}</p></div></article>)}
        </div>
      </section>

      <section className="section section--inner">
        <SectionHeader title="搜索 / 讨论原文" />
        <div className="report-trust-grid">
          {safeDraft.evidence.map((item) => (
            <article key={item.id} className="evidence-card evidence-card--live">
              <div className="topic-card__head">
                <p className="eyebrow">{item.providerLabel} / {resultTypeLabel(item.type)}</p>
                <ConfidenceBadge score={Math.round(item.score)} label={item.credibilityLabel} />
              </div>
              <h3>{item.title}</h3>
              <p className="evidence-card__summary-zh">{item.summaryZh}</p>
              <div className="credibility-note"><strong>{item.credibilityLabel}</strong><p>{item.credibilityNote}</p></div>
              <a href={item.url} target="_blank" rel="noreferrer" className="inline-link">打开原文</a>
            </article>
          ))}
        </div>
      </section>

      <section className="section section--inner">
        <SectionHeader title="调试信息" />
        <div className="stack">
          {(safeDraft.debugNotes ?? []).length ? (safeDraft.debugNotes ?? []).map((item) => <article key={item} className="report-card"><p>{item}</p></article>) : <article className="report-card"><p>当前没有额外调试信息。</p></article>}
        </div>
      </section>
    </article>
  )
}

function NotebookPage() {
  const { notebookEntries, setNotebookEntries } = useAppStore()
  const [activeId, setActiveId] = useState<string | null>(notebookEntries[0]?.id ?? null)
  const activeEntry = notebookEntries.find((item) => item.id === activeId) ?? null

  const createEntry = () => {
    const entry: NotebookEntry = {
      id: `${Date.now()}`,
      title: '新笔记',
      body: '',
      linkedReportId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setNotebookEntries((current) => [entry, ...current])
    setActiveId(entry.id)
  }

  const updateActiveEntry = (patch: Partial<NotebookEntry>) => {
    if (!activeEntry) return
    setNotebookEntries((current) => current.map((item) => item.id === activeEntry.id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item))
  }

  return (
    <div className="page">
      <section className="hero-panel hero-panel--settings">
        <div className="hero-panel__content"><p className="eyebrow eyebrow--gold">笔记本</p></div>
        <div className="utility-card utility-card--compact"><BookOpen size={18} /><strong>{notebookEntries.length} 篇笔记</strong><span>单篇笔记会保留标题、正文和更新时间。</span></div>
      </section>

      <section className="split-section">
        <div className="section">
          <SectionHeader title="笔记列表" action={<button type="button" className="secondary-button" onClick={createEntry}>新建笔记</button>} />
          <div className="stack">
            {notebookEntries.length ? notebookEntries.map((item) => (
              <article key={item.id} className={cx('history-card', activeId === item.id && 'timeline-card--linked')} onClick={() => setActiveId(item.id)}>
                <div className="history-card__body">
                  <strong>{item.title || '未命名笔记'}</strong>
                  <p className="muted">{item.body || '这篇笔记还没有内容。'}</p>
                  <p className="muted">{formatDateTime(item.updatedAt)}</p>
                </div>
              </article>
            )) : <article className="empty-card"><Sparkles size={18} /><p>还没有笔记，可以先从蒸馏炉写入一篇，或在这里新建。</p></article>}
          </div>
        </div>

        <div className="section">
          <SectionHeader title="单篇笔记" />
          {activeEntry ? (
            <article className="note-card">
              <label className="field">标题<input value={activeEntry.title} onChange={(event) => updateActiveEntry({ title: event.target.value })} /></label>
              <label className="field">正文<textarea value={activeEntry.body} onChange={(event) => updateActiveEntry({ body: event.target.value })} placeholder="记录你的判断、待验证变量、会议结论或下一步动作。" /></label>
              <div className="meta-row">
                {activeEntry.linkedReportId ? <MetaPill label="已关联报告" /> : <MetaPill label="独立笔记" />}
                <MetaPill label={formatDateTime(activeEntry.updatedAt)} />
              </div>
            </article>
          ) : <article className="empty-card"><Sparkles size={18} /><p>先选择一篇笔记。</p></article>}
        </div>
      </section>
    </div>
  )
}

function SettingsPage() {
  const { searchSettings, setSearchSettings } = useAppStore()
  const [apiTestResults, setApiTestResults] = useState<ApiTestResult[]>([])
  const [llmTestResults, setLlmTestResults] = useState<ApiTestResult[]>([])
  const [isTestingApis, setIsTestingApis] = useState(false)
  const [isTestingLlm, setIsTestingLlm] = useState(false)

  function updateSearchSettings<K extends keyof SearchSettings>(key: K, value: SearchSettings[K]) {
    setSearchSettings((current) => ({ ...current, [key]: value }))
  }

  return (
    <div className="page">
      <section className="hero-panel hero-panel--settings">
        <div className="hero-panel__content"><p className="eyebrow eyebrow--gold">设置</p></div>
        <div className="utility-card utility-card--compact"><ShieldCheck size={18} /><strong>版本 {APP_VERSION}</strong><span>新方案默认依赖大模型。</span></div>
      </section>

      <section className="section">
        <SectionHeader title="搜索配置" />
        <div className="settings-grid">
          <article className="note-card">
            <label className="field">秘塔 API Key<input value={searchSettings.mitaApiKey} onChange={(event) => updateSearchSettings('mitaApiKey', event.target.value)} placeholder="填写你的秘塔 API Key" /></label>
            <button type="button" className="primary-button primary-button--wide" onClick={async () => { setIsTestingApis(true); setApiTestResults(await testSearchSettings(searchSettings)); setIsTestingApis(false) }}>{isTestingApis ? '正在测试秘塔...' : '测试秘塔配置'}</button>
            {apiTestResults.length > 0 && <div className="stack">{apiTestResults.map((item) => <article key={item.id} className={`api-test-card ${item.ok ? 'is-success' : 'is-error'}`}><div className="api-test-card__head"><strong>{item.label}</strong><span>{item.ok ? '可用' : '异常'}</span></div><p>{item.detail}</p></article>)}</div>}
          </article>

          <article className="note-card">
            <label className="settings-toggle"><div><strong>启用大模型</strong><span>这版新方案必须依赖大模型整理问题、生成报告和笔记聊天。</span></div><input type="checkbox" checked={searchSettings.enableLlmEnhancement} onChange={(event) => updateSearchSettings('enableLlmEnhancement', event.target.checked)} /></label>
            <label className="field">LLM API URL<input value={searchSettings.llmApiUrl} onChange={(event) => updateSearchSettings('llmApiUrl', event.target.value)} placeholder="例如：https://你的服务商域名/v1/chat/completions" /></label>
            <label className="field">LLM API Key<input value={searchSettings.llmApiKey} onChange={(event) => updateSearchSettings('llmApiKey', event.target.value)} placeholder="填写大模型 API Key" /></label>
            <label className="field">模型名称<input value={searchSettings.llmModel} onChange={(event) => updateSearchSettings('llmModel', event.target.value)} placeholder="例如：gpt-4.1-mini" /></label>
            <label className="field">可选系统提示词<textarea value={searchSettings.llmSystemPrompt} onChange={(event) => updateSearchSettings('llmSystemPrompt', event.target.value)} placeholder="可选，用于覆盖默认系统提示词" /></label>
            <label className="field">推理约束<textarea value={searchSettings.llmReasoningConfig} onChange={(event) => updateSearchSettings('llmReasoningConfig', event.target.value)} placeholder="可选，用于约束模型的判断顺序或思考步骤" /></label>
            <button type="button" className="primary-button primary-button--wide" onClick={async () => { setIsTestingLlm(true); setLlmTestResults(await testLlmSettings(searchSettings)); setIsTestingLlm(false) }}>{isTestingLlm ? '正在测试大模型...' : '测试大模型配置'}</button>
            {llmTestResults.length > 0 && <div className="stack">{llmTestResults.map((item) => <article key={item.id} className={`api-test-card ${item.ok ? 'is-success' : 'is-error'}`}><div className="api-test-card__head"><strong>{item.label}</strong><span>{item.ok ? '可用' : '异常'}</span></div><p>{item.detail}</p></article>)}</div>}
          </article>
        </div>
      </section>
    </div>
  )
}

function formatVariableDirection(variable: DraftVariable) {
  if (variable.direction === 'up') return '抬升'
  if (variable.direction === 'risk') return '承压'
  return '观察'
}

function resultTypeLabel(type: 'paper' | 'report' | 'discussion') {
  if (type === 'paper') return '论文'
  if (type === 'report') return '报告'
  return '讨论'
}

function formatDateTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

function ConfidenceBadge({ score, label }: { score: number; label: string }) {
  return <span className="confidence-badge"><span className="confidence-badge__dot" />{label} {score}</span>
}

function MetaPill({ label }: { label: string }) {
  return <span className="meta-pill">{label}</span>
}

function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  return <div className="section-header"><h2 className="section-title">{title}</h2>{action}</div>
}

export default App
