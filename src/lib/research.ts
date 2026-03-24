import { Capacitor, CapacitorHttp } from '@capacitor/core'
import type { Topic } from '../data'

type ProviderId = 'mita' | 'openalex' | 'crossref' | 'hackernews'
type ResultType = 'paper' | 'report' | 'discussion'
type VariableDirection = 'up' | 'watch' | 'risk'

export interface SearchSettings {
  mitaApiKey: string
  enableLlmEnhancement: boolean
  llmApiUrl: string
  llmApiKey: string
  llmModel: string
  llmSystemPrompt: string
  llmReasoningConfig: string
}

interface SearchContext {
  topic: Topic
  question: string
  lens: string
  windowText: string
  searchSettings: SearchSettings
  onProgress?: (stage: string, detail: string) => void | Promise<void>
}

export const defaultSearchSettings: SearchSettings = {
  mitaApiKey: '',
  enableLlmEnhancement: true,
  llmApiUrl: 'https://api.openai.com/v1/chat/completions',
  llmApiKey: '',
  llmModel: 'gpt-4.1-mini',
  llmSystemPrompt: '',
  llmReasoningConfig: '',
}

export interface ResearchResult {
  id: string
  provider: ProviderId
  providerLabel: string
  type: ResultType
  title: string
  summary: string
  summaryZh: string
  url: string
  publishedAt: string | null
  metrics: string
  credibility: number
  credibilityLabel: string
  credibilityNote: string
  score: number
  keywords: string[]
}

export interface DraftJudgment {
  title: string
  summary: string
}

export interface DraftVariable {
  name: string
  direction: VariableDirection
  summary: string
}

export interface DraftBlindSpot {
  title: string
  summary: string
  whyItMatters: string
}

export interface SearchBrief {
  rewrittenQuestion: string
  questionType: string
  needsAcademicSupport: boolean
  academicReason: string
  searchQueries: string[]
  searchFocus: string[]
  searchNotes: string[]
}

export interface SourceCluster {
  title: string
  summary: string
  urls: string[]
}

export interface ResearchDraft {
  mode: 'live'
  synthesisMode: 'llm'
  kicker: string
  title: string
  summary: string
  essence: {
    title: string
    summary: string
  }
  judgments: DraftJudgment[]
  variables: DraftVariable[]
  conflict: {
    title: string
    summary: string
  }
  blindSpots: DraftBlindSpot[]
  evidence: ResearchResult[]
  topTerms: string[]
  providerLabels: string[]
  resultCount: number
  recentCount: number
  searchQuery: string
  searchBrief: SearchBrief
  credibilitySummary: string
  sourceClusters: SourceCluster[]
  debugNotes: string[]
}

export interface ApiTestResult {
  id: string
  label: string
  ok: boolean
  detail: string
}

interface MitaSearchResponse {
  results?: unknown[]
  items?: unknown[]
  webpages?: unknown[]
  data?: unknown[] | { results?: unknown[]; items?: unknown[]; webpages?: unknown[] }
}

interface ChatCompletionsResponse {
  choices?: Array<{
    message?: {
      content?: string
    }
  }>
}

interface ResponsesApiResponse {
  output_text?: string
  output?: Array<{
    content?: Array<{
      type?: string
      text?: string
    }>
  }>
}

class HttpError extends Error {
  status: number
  bodyText: string

  constructor(status: number, bodyText: string) {
    super(`Request failed with status ${status}${bodyText ? `: ${bodyText}` : ''}`)
    this.name = 'HttpError'
    this.status = status
    this.bodyText = bodyText
  }
}

const REQUEST_TIMEOUT_MS = 300000

const PROVIDER_LABELS: Record<ProviderId, string> = {
  mita: '秘塔搜索',
  openalex: 'OpenAlex',
  crossref: 'Crossref',
  hackernews: 'Hacker News',
}

const STOP_WORDS = new Set([
  'about', 'after', 'again', 'also', 'and', 'are', 'because', 'been', 'before',
  'between', 'both', 'but', 'can', 'could', 'does', 'during', 'each', 'from',
  'have', 'into', 'more', 'most', 'near', 'news', 'only', 'over', 'than', 'that',
  'the', 'their', 'them', 'then', 'there', 'these', 'they', 'this', 'those', 'through',
  'topic', 'what', 'when', 'where', 'which', 'while', 'with', 'would', 'year', 'years',
  'analysis', 'research', 'latest', 'using', 'based', 'across', 'under', 'within',
])

export async function generateResearchDraft(
  args: SearchContext,
): Promise<ResearchDraft> {
  if (!canUseLlm(args.searchSettings)) {
    throw new Error('当前方案必须接入大模型。请先在设置页完成大模型配置。')
  }

  await args.onProgress?.('preparing', '正在生成检索词')
  const brief = await buildSearchBrief(args)
  await args.onProgress?.('searching', '正在检索多源信息')
  const evidence = await searchResearch(args, brief)

  if (!evidence.length) {
    throw new Error('没有检索到足够稳定的结果，请缩小问题范围或调整问题表述后重试。')
  }

  await args.onProgress?.('synthesizing', '正在生成 1-3-2-1 报告')
  const llmDraft = await buildLlmEnhancedDraft(args, brief, evidence)
  if (llmDraft) {
    await args.onProgress?.('completed', '报告已生成')
    return llmDraft
  }

  throw new Error('大模型没有返回符合 1-3-2-1 展示格式的结构化内容，请重试。')
}

export async function testSearchSettings(settings: SearchSettings): Promise<ApiTestResult[]> {
  if (!settings.mitaApiKey.trim()) {
    return [{ id: 'mita-missing-config', label: '秘塔搜索', ok: false, detail: '请先填写秘塔 API Key。' }]
  }

  try {
    const results = await searchMita('artificial intelligence', settings.mitaApiKey.trim())
    return [{
      id: 'mita',
      label: '秘塔搜索',
      ok: results.length > 0,
      detail: results.length > 0 ? `连通成功，拿到 ${results.length} 条测试结果。` : '请求成功，但没有返回可用结果。',
    }]
  } catch (error) {
    return [{ id: 'mita', label: '秘塔搜索', ok: false, detail: formatApiError(error) }]
  }
}

export async function testLlmSettings(settings: SearchSettings): Promise<ApiTestResult[]> {
  if (!canUseLlm(settings)) {
    return [{
      id: 'llm-missing-config',
      label: '大模型',
      ok: false,
      detail: '请至少填写 LLM API URL、API Key 和模型名称，并开启大模型增强。',
    }]
  }

  try {
    const response = await requestLlm(settings, {
      model: settings.llmModel.trim(),
      messages: [
        { role: 'system', content: 'Reply with a short JSON object only.' },
        { role: 'user', content: 'Return {"ok":true,"message":"LLM API is reachable."}' },
      ],
      temperature: 0.1,
    }, '测试大模型')
    const content = extractLlmText(response)
    return [{ id: 'llm', label: '大模型', ok: Boolean(content), detail: content ? '连通成功，大模型接口已可调用。' : '接口已返回，但没有拿到内容。' }]
  } catch (error) {
    return [{ id: 'llm', label: '大模型', ok: false, detail: formatApiError(error) }]
  }
}

async function buildSearchBrief(context: SearchContext): Promise<SearchBrief> {
  const systemPrompt =
    context.searchSettings.llmSystemPrompt.trim() ||
    [
      'You rewrite a user question into a concrete web search plan.',
      'Return strict JSON only in Chinese.',
      'Classify the question type before writing queries.',
      'Decide whether academic evidence is needed.',
      'For social, public-opinion, current affairs, market, company, policy, or other non-academic questions, academic evidence is usually not needed.',
      'If academic evidence is needed, it is supplementary only and must not override newer internet facts.',
      'Each search query must preserve the user question intent and include concrete entities, constraints, or time windows when available.',
      'All searchQueries are for Metaso web search.',
      'You must return at least 3 distinct searchQueries.',
    ].join(' ')
  const reasoningConfig = context.searchSettings.llmReasoningConfig.trim()
  const content = await requestLlmText(
    context.searchSettings,
    systemPrompt,
    JSON.stringify({
      task: '把用户问题整理成搜索计划',
      question: context.question,
      lens: context.lens,
      windowText: context.windowText,
      topic: {
        title: context.topic.title,
        shortTitle: context.topic.shortTitle,
      },
      reasoningConfig,
      outputSchema: {
        rewrittenQuestion: 'string',
        questionType: 'string',
        needsAcademicSupport: true,
        academicReason: 'string',
        searchQueries: ['string'],
        searchFocus: ['string'],
        searchNotes: ['string'],
      },
    }),
    0.2,
    '生成检索词',
  )
  const parsed = parseJsonObject(content)
  const rewrittenQuestion = getString(parsed?.rewrittenQuestion)
  const searchQueries = normalizeStringArray(parsed?.searchQueries, 4, [])
  const hasConcreteQueries = searchQueries.some((item) => item.trim().length >= 8)

  if (!parsed || !rewrittenQuestion || searchQueries.length < 2 || !hasConcreteQueries) {
    throw new Error(
      !parsed
        ? '大模型没有返回可解析的 JSON 检索计划。'
        : '大模型返回的检索词不够具体，无法继续生成报告。',
    )
  }

  return {
    rewrittenQuestion,
    questionType: getString(parsed?.questionType) || '未分类',
    needsAcademicSupport: Boolean(parsed?.needsAcademicSupport),
    academicReason: getString(parsed?.academicReason) || '未额外说明',
    searchQueries,
    searchFocus: normalizeStringArray(parsed?.searchFocus, 4, [context.lens || '关键变量', context.windowText]),
    searchNotes: normalizeStringArray(
      parsed?.searchNotes,
      5,
      [
        '先检索事实，再形成判断。',
        parsed?.needsAcademicSupport ? '如涉及论文，只能作为补充证据。' : '本题优先依赖互联网最新事实，不补学术论文。',
      ],
    ),
  }
}

async function searchResearch(context: SearchContext, brief: SearchBrief): Promise<ResearchResult[]> {
  const queryList = brief.searchQueries.slice(0, 3).filter(Boolean)
  const runners: Array<Promise<ResearchResult[]>> = []

  if (context.searchSettings.mitaApiKey.trim()) {
    for (const query of queryList) {
      runners.push(searchMita(query, context.searchSettings.mitaApiKey.trim()))
    }
  }

  const settled = await Promise.allSettled(runners)
  const merged = settled.flatMap((item) => (item.status === 'fulfilled' ? item.value : []))
  return rankAndDedupeResults(merged).slice(0, 12)
}

async function buildLlmEnhancedDraft(
  context: SearchContext,
  brief: SearchBrief,
  evidence: ResearchResult[],
): Promise<ResearchDraft | null> {
  try {
    await delay(900)
    const content = await requestLlmText(
      context.searchSettings,
      [
        'You are a research distillation engine.',
        'Read the retrieved Metaso evidence and produce a strict JSON report in Chinese.',
        'Your workflow is: 1) understand and normalize the question, 2) organize Metaso results, 3) audit the evidence and make judgments, 4) output a structured report.',
        'Treat Metaso internet search results as the primary source of truth for current facts.',
        'If the question is non-academic, social, or current-affairs oriented, do not let paper-like results dominate the conclusion.',
        'If academic evidence appears or is needed, use it only as supplementary evidence.',
        'When internet evidence and paper evidence conflict, prefer newer verifiable internet facts for current-state judgments and explain the conflict.',
        'The report must include 3 judgments, 2 variables, 1 conflict, 3 blind spots, and credibility analysis.',
        'All fields are required.',
        'Do not output markdown, commentary, or partial answers.',
        'Return JSON only.',
      ].join(' '),
      JSON.stringify({
        task: '将检索结果整理为 1-3-2-1 报告',
        question: context.question,
        lens: context.lens,
        windowText: context.windowText,
        brief,
        evidence: evidence.slice(0, 10).map((item) => ({
          provider: item.providerLabel,
          type: item.type,
          title: item.title,
          summary: item.summaryZh || item.summary,
          url: item.url,
          publishedAt: item.publishedAt,
          credibilityLabel: item.credibilityLabel,
        })),
        outputSchema: {
          title: 'string',
          summary: 'string',
          essence: { title: 'string', summary: 'string' },
          judgments: [{ title: 'string', summary: 'string' }],
          variables: [{ name: 'string', direction: 'up|watch|risk', summary: 'string' }],
          conflict: { title: 'string', summary: 'string' },
          blindSpots: [{ title: 'string', summary: 'string', whyItMatters: 'string' }],
          credibilitySummary: 'string',
          sourceClusters: [{ title: 'string', summary: 'string', urls: ['string'] }],
        },
      }),
      0.2,
      '生成报告',
    )
    const parsed = parseJsonObject(content)
    if (!parsed) return null

    const judgments = normalizeJudgments(parsed.judgments)
    const variables = normalizeVariables(parsed.variables)
    const blindSpots = normalizeBlindSpots(parsed.blindSpots)
    const conflict = getObject(parsed.conflict)
    const essence = getObject(parsed.essence)

    if (judgments.length < 3 || variables.length < 2 || blindSpots.length < 2) {
      throw new Error('大模型返回的报告字段不完整，缺少足够的 judgments / variables / blindSpots。')
    }

    return {
      mode: 'live',
      synthesisMode: 'llm',
      kicker: `${context.lens || '研究'} / ${context.windowText} / 大模型驱动`,
      title: getString(parsed.title) || brief.rewrittenQuestion,
      summary: getString(parsed.summary) || '本轮先由大模型整理问题，再基于秘塔搜索结果完成整理、审查和判断，最后输出 1-3-2-1 报告。',
      essence: {
        title: getString(essence.title) || '这件事的本质',
        summary: getString(essence.summary) || '当前证据已被整理为一条更聚焦的核心判断。',
      },
      judgments,
      variables,
      conflict: {
        title: getString(conflict.title) || '核心分歧',
        summary: getString(conflict.summary) || '不同证据之间仍存在值得继续追踪的冲突点。',
      },
      blindSpots,
      evidence,
      topTerms: collectTopTerms(evidence),
      providerLabels: [...new Set(evidence.map((item) => item.providerLabel))],
      resultCount: evidence.length,
      recentCount: evidence.filter((item) => getRecencyScore(item.publishedAt) >= 0.45).length,
      searchQuery: brief.searchQueries.join(' | '),
      searchBrief: brief,
      credibilitySummary: getString(parsed.credibilitySummary) || '可信度由大模型结合秘塔结果的时效性、来源一致性与证据冲突情况综合判断；若出现论文，只作为补充证据。',
      sourceClusters: normalizeSourceClusters(parsed.sourceClusters, evidence),
      debugNotes: [
        '搜索提示词生成方式：大模型生成',
        `问题类型：${brief.questionType || '未分类'}`,
        `是否需要学术补充：${brief.needsAcademicSupport ? '需要，但仅作补充证据' : '不需要，优先互联网最新事实'}`,
        `学术补充判断：${brief.academicReason || '未额外说明'}`,
        `本次主上下文来自用户问题：${context.question.trim() || '未填写问题'}`,
      ],
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error
    }
    throw new Error('大模型没有返回符合要求的结构化报告。')
  }
}

async function requestLlmText(
  settings: SearchSettings,
  systemPrompt: string,
  userContent: string,
  temperature: number,
  stageLabel: string,
): Promise<string> {
  const response = await requestLlm(settings, {
    model: settings.llmModel.trim(),
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    temperature,
  }, stageLabel)

  return extractLlmText(response)
}

async function requestLlm(
  settings: SearchSettings,
  payload: Record<string, unknown>,
  stageLabel: string,
): Promise<ChatCompletionsResponse | ResponsesApiResponse> {
  try {
    return await fetchJson<ChatCompletionsResponse | ResponsesApiResponse>(
      settings.llmApiUrl.trim(),
      {
        Authorization: `Bearer ${settings.llmApiKey.trim()}`,
        'Content-Type': 'application/json',
      },
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    )
  } catch (error) {
    if (error instanceof HttpError && error.status === 503) {
      await delay(1500)
      try {
        return await fetchJson<ChatCompletionsResponse | ResponsesApiResponse>(
          settings.llmApiUrl.trim(),
          {
            Authorization: `Bearer ${settings.llmApiKey.trim()}`,
            'Content-Type': 'application/json',
          },
          {
            method: 'POST',
            body: JSON.stringify(payload),
          },
        )
      } catch (retryError) {
        throw enrichStageError(retryError, `${stageLabel}失败：服务端返回 503，已自动重试 1 次但仍失败。`)
      }
    }

    throw enrichStageError(error, `${stageLabel}失败`)
  }
}

async function searchMita(query: string, apiKey: string): Promise<ResearchResult[]> {
  const response = await fetchJson<MitaSearchResponse>(
    'https://metaso.cn/api/v1/search',
    {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    {
      method: 'POST',
      body: JSON.stringify({ q: query }),
    },
  )

  const rawItems = extractMitaItems(response).slice(0, 6)
  return rawItems.map((item, index) => {
    const record = getObject(item)
    const title = getString(record.title) || getString(record.name) || `秘塔结果 ${index + 1}`
    const url = getString(record.url) || getString(record.link)
    const summary = getString(record.snippet) || getString(record.summary) || getString(record.content)
    const publishedAt = getString(record.published_at) || getString(record.publishTime) || null
    return finalizeResearchResult({
      id: `mita-${normalizeKey(title)}-${index}`,
      provider: 'mita',
      providerLabel: PROVIDER_LABELS.mita,
      type: inferResultType(title, summary),
      title,
      summary,
      summaryZh: summary || '秘塔返回了一条结果，建议点击原文核实。',
      url,
      publishedAt,
      metrics: 'web search',
      credibility: 76,
      keywords: extractTerms(`${title} ${summary}`),
    })
  }).filter((item) => Boolean(item.url))
}

function rankAndDedupeResults(results: ResearchResult[]) {
  const deduped = new Map<string, ResearchResult>()
  for (const result of results) {
    const key = normalizeKey(result.url || result.title)
    const existing = deduped.get(key)
    if (!existing || existing.score < result.score) {
      deduped.set(key, result)
    }
  }
  return [...deduped.values()].sort((left, right) => right.score - left.score)
}

function finalizeResearchResult(
  base: Omit<ResearchResult, 'credibilityLabel' | 'credibilityNote' | 'score'>,
): ResearchResult {
  const recencyScore = getRecencyScore(base.publishedAt)
  const metricSignal = getMetricSignal(base.metrics)
  const score = clamp(base.credibility * 0.58 + recencyScore * 25 + metricSignal * 17, 1, 99)
  const credibilityLabel = getCredibilityLabel(score)
  const credibilityNote = buildCredibilityNote(base, score)
  return { ...base, credibilityLabel, credibilityNote, score }
}

async function fetchJson<T>(
  url: string,
  headers: Record<string, string> = {},
  init: RequestInit = {},
): Promise<T> {
  const controller = new AbortController()
  const timeout = globalThis.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const mergedHeaders = { Accept: 'application/json', ...headers }

    if (Capacitor.isNativePlatform()) {
      const nativeResponse = await CapacitorHttp.request({
        url,
        method: init.method ?? 'GET',
        headers: mergedHeaders,
        data: parseRequestBody(init.body),
        connectTimeout: REQUEST_TIMEOUT_MS,
        readTimeout: REQUEST_TIMEOUT_MS,
      })

      if (nativeResponse.status < 200 || nativeResponse.status >= 300) {
        throw new HttpError(nativeResponse.status, stringifyErrorBody(nativeResponse.data))
      }

      return normalizeJsonPayload<T>(nativeResponse.data)
    }

    const response = await fetch(url, {
      method: init.method ?? 'GET',
      body: init.body,
      headers: mergedHeaders,
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new HttpError(response.status, await response.text())
    }

    return (await response.json()) as T
  } finally {
    globalThis.clearTimeout(timeout)
  }
}

function parseRequestBody(body: BodyInit | null | undefined) {
  if (typeof body !== 'string') return undefined
  try {
    return JSON.parse(body) as Record<string, unknown>
  } catch {
    return body
  }
}

function normalizeJsonPayload<T>(data: unknown): T {
  if (typeof data === 'string') {
    return JSON.parse(data) as T
  }
  return data as T
}

function extractLlmText(response: ChatCompletionsResponse | ResponsesApiResponse) {
  if ('choices' in response) {
    const content = response.choices?.[0]?.message?.content
    if (typeof content === 'string' && content.trim()) {
      return content
    }
  }

  if ('output_text' in response && typeof response.output_text === 'string' && response.output_text.trim()) {
    return response.output_text
  }

  if (!('output' in response)) {
    return ''
  }

  return response.output
    ?.flatMap((item) => item.content ?? [])
    .filter((item) => item.type === 'output_text' || item.type === 'text')
    .map((item) => item.text ?? '')
    .join('\n')
    .trim() ?? ''
}

function parseJsonObject(content: string) {
  const trimmed = content.trim()
  if (!trimmed) return null
  try {
    return JSON.parse(trimmed) as Record<string, unknown>
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/)
    if (!match) return null
    try {
      return JSON.parse(match[0]) as Record<string, unknown>
    } catch {
      return null
    }
  }
}

function normalizeStringArray(value: unknown, limit: number, fallback: string[]) {
  if (!Array.isArray(value)) {
    return fallback.filter(Boolean).slice(0, limit)
  }
  const items = value.map((item) => getString(item)).filter(Boolean)
  return (items.length ? items : fallback).slice(0, limit)
}

function normalizeSourceClusters(value: unknown, evidence: ResearchResult[]) {
  if (!Array.isArray(value)) {
    return buildDefaultSourceClusters(evidence)
  }

  const clusters = value.map((item) => {
    const record = getObject(item)
    return {
      title: getString(record.title) || '来源组',
      summary: getString(record.summary) || '建议打开原文继续核实。',
      urls: normalizeStringArray(record.urls, 4, []),
    }
  }).filter((item) => item.urls.length > 0)

  return clusters.length ? clusters.slice(0, 4) : buildDefaultSourceClusters(evidence)
}

function buildDefaultSourceClusters(evidence: ResearchResult[]): SourceCluster[] {
  return evidence.slice(0, 4).map((item) => ({
    title: item.title,
    summary: item.summaryZh || item.summary,
    urls: [item.url].filter(Boolean),
  }))
}

function extractMitaItems(response: MitaSearchResponse) {
  if (Array.isArray(response.results)) return response.results
  if (Array.isArray(response.items)) return response.items
  if (Array.isArray(response.webpages)) return response.webpages
  if (Array.isArray(response.data)) return response.data
  if (typeof response.data === 'object' && response.data !== null) {
    const data = response.data as Record<string, unknown>
    if (Array.isArray(data.results)) return data.results
    if (Array.isArray(data.items)) return data.items
    if (Array.isArray(data.webpages)) return data.webpages
  }
  return []
}

function inferResultType(title: string, summary: string): ResultType {
  const haystack = `${title} ${summary}`.toLowerCase()
  if (haystack.includes('paper') || haystack.includes('journal') || haystack.includes('doi')) return 'paper'
  if (haystack.includes('discussion') || haystack.includes('comment') || haystack.includes('thread')) return 'discussion'
  return 'report'
}

function collectTopTerms(results: ResearchResult[]) {
  const scores = new Map<string, number>()
  for (const result of results) {
    for (const term of result.keywords) {
      if (STOP_WORDS.has(term)) continue
      scores.set(term, (scores.get(term) ?? 0) + result.score / 100)
    }
  }
  return [...scores.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, 8)
    .map(([term]) => term)
}

function extractTerms(text: string) {
  return [...new Set(
    (text.toLowerCase().match(/[a-z][a-z0-9-]{2,}/g) ?? [])
      .flatMap((term) => term.split('-'))
      .map((term) => term.trim())
      .filter((term) => term && !STOP_WORDS.has(term)),
  )]
}

function getRecencyScore(value: string | null) {
  if (!value) return 0.18
  const timestamp = Date.parse(value)
  if (Number.isNaN(timestamp)) return 0.18
  const days = Math.max(0, (Date.now() - timestamp) / 86_400_000)
  if (days <= 120) return 1
  if (days <= 365) return 0.72
  if (days <= 730) return 0.5
  if (days <= 1825) return 0.28
  return 0.12
}

function getMetricSignal(metrics: string) {
  const match = metrics.match(/(\d+(?:\.\d+)?)/)
  if (!match) return 0.18
  const value = Number(match[1])
  if (!Number.isFinite(value)) return 0.18
  return clamp(Math.log10(value + 1) / 3, 0.1, 1)
}

function getCredibilityLabel(score: number) {
  if (score >= 88) return '高可信'
  if (score >= 75) return '中高可信'
  if (score >= 60) return '中等可信'
  return '观察级'
}

function buildCredibilityNote(
  result: Omit<ResearchResult, 'credibilityLabel' | 'credibilityNote' | 'score'>,
  score: number,
) {
  const freshness = getRecencyScore(result.publishedAt) >= 0.72 ? '时效较新' : '需要留意时效'
  if (result.provider === 'mita') {
    return `秘塔主检索结果，${freshness}，建议打开原文链接继续核实。综合可信度 ${Math.round(score)}。`
  }
  if (result.provider === 'openalex') {
    return `学术索引来源，${freshness}，适合做交叉验证。综合可信度 ${Math.round(score)}。`
  }
  if (result.provider === 'crossref') {
    return `正式发表索引来源，${freshness}，适合核实出处。综合可信度 ${Math.round(score)}。`
  }
  return `讨论类来源，适合补充市场和社区视角。综合可信度 ${Math.round(score)}。`
}

function canUseLlm(settings: SearchSettings) {
  return Boolean(
    settings.enableLlmEnhancement &&
    settings.llmApiUrl.trim() &&
    settings.llmApiKey.trim() &&
    settings.llmModel.trim(),
  )
}

function getString(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : ''
}

function getObject(value: unknown) {
  return typeof value === 'object' && value !== null ? value as Record<string, unknown> : {}
}

function normalizeJudgments(value: unknown): DraftJudgment[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => {
    const record = getObject(item)
    return {
      title: getString(record.title),
      summary: getString(record.summary),
    }
  }).filter((item) => item.title && item.summary).slice(0, 3)
}

function normalizeVariables(value: unknown): DraftVariable[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => {
    const record = getObject(item)
    const direction = getString(record.direction)
    return {
      name: getString(record.name),
      direction: direction === 'up' || direction === 'watch' || direction === 'risk' ? direction : 'watch',
      summary: getString(record.summary),
    } as DraftVariable
  }).filter((item) => item.name && item.summary).slice(0, 2)
}

function normalizeBlindSpots(value: unknown): DraftBlindSpot[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => {
    const record = getObject(item)
    return {
      title: getString(record.title),
      summary: getString(record.summary),
      whyItMatters: getString(record.whyItMatters),
    }
  }).filter((item) => item.title && item.summary && item.whyItMatters).slice(0, 4)
}

function normalizeKey(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

function stringifyErrorBody(data: unknown) {
  if (typeof data === 'string') return data.trim().slice(0, 240)
  if (data == null) return ''
  try {
    return JSON.stringify(data).slice(0, 240)
  } catch {
    return String(data).slice(0, 240)
  }
}

function formatApiError(error: unknown) {
  if (error instanceof DOMException && error.name === 'AbortError') {
    return `请求超时（${Math.round(REQUEST_TIMEOUT_MS / 1000)} 秒）。模型可达但响应偏慢，建议稍后重试或继续压缩单次请求负载。`
  }
  if (error instanceof TypeError) {
    return '请求没有发成功，常见原因是 CORS、证书或网络不可达。'
  }
  if (error instanceof HttpError) {
    if (error.status === 503) {
      return '服务端返回 503，常见原因是网关过载、请求过密或单次请求负载过大。'
    }
    return error.message
  }
  if (error instanceof Error) {
    return error.message
  }
  return '接口调用失败，请检查配置。'
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function enrichStageError(error: unknown, prefix: string) {
  if (error instanceof Error) {
    return new Error(`${prefix}。${formatApiError(error)}`)
  }

  return new Error(prefix)
}

function delay(ms: number) {
  return new Promise((resolve) => globalThis.setTimeout(resolve, ms))
}
