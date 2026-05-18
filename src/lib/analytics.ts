export interface DailyAnalytics {
  views: number
  clicks: number
  totalSessionMs: number
  sessions: number
}

export interface AnalyticsData {
  totalViews: number
  uniqueVisitors: number
  clickThroughs: number
  totalSessionMs: number
  totalSessions: number
  avgSessionMs: number
  daily: Record<string, DailyAnalytics>
  sectionClicks: Record<string, number>
}

export const EMPTY_ANALYTICS: AnalyticsData = {
  totalViews: 0,
  uniqueVisitors: 0,
  clickThroughs: 0,
  totalSessionMs: 0,
  totalSessions: 0,
  avgSessionMs: 0,
  daily: {},
  sectionClicks: {},
}

const STORAGE_PREFIX = 'portfolio_analytics_'
const VISITOR_KEY = 'portfolio_visitor_id'
const VISITOR_PREFIX = 'portfolio_visitors_'

const getDayKey = (date = new Date()) => date.toISOString().slice(0, 10)

const safeParse = (raw: string) => {
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const getStorage = () => {
  if (typeof window === 'undefined') return null
  return window.localStorage
}

const ensureDaily = (data: AnalyticsData, dayKey: string) => {
  if (!data.daily[dayKey]) {
    data.daily[dayKey] = { views: 0, clicks: 0, totalSessionMs: 0, sessions: 0 }
  }
}

const getVisitorId = () => {
  const storage = getStorage()
  if (!storage) return 'anonymous'
  const existing = storage.getItem(VISITOR_KEY)
  if (existing) return existing
  const generated = `${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`
  storage.setItem(VISITOR_KEY, generated)
  return generated
}

const updateUniqueVisitors = (slug: string, data: AnalyticsData) => {
  const storage = getStorage()
  if (!storage) return
  const key = `${VISITOR_PREFIX}${slug}`
  const raw = storage.getItem(key)
  const parsed = raw ? safeParse(raw) : null
  const visitors = Array.isArray(parsed) ? parsed : []
  const visitorId = getVisitorId()
  if (!visitors.includes(visitorId)) {
    visitors.push(visitorId)
    storage.setItem(key, JSON.stringify(visitors))
  }
  data.uniqueVisitors = visitors.length
}

export const loadAnalytics = (slug: string): AnalyticsData => {
  const storage = getStorage()
  if (!storage) return { ...EMPTY_ANALYTICS }
  const raw = storage.getItem(`${STORAGE_PREFIX}${slug}`)
  if (!raw) return { ...EMPTY_ANALYTICS }
  const parsed = safeParse(raw)
  if (!parsed || typeof parsed !== 'object') return { ...EMPTY_ANALYTICS }
  return {
    ...EMPTY_ANALYTICS,
    ...parsed,
    daily: parsed.daily || {},
    sectionClicks: parsed.sectionClicks || {},
  }
}

export const saveAnalytics = (slug: string, data: AnalyticsData) => {
  const storage = getStorage()
  if (!storage) return
  storage.setItem(`${STORAGE_PREFIX}${slug}`, JSON.stringify(data))
}

export const recordPortfolioView = (slug: string) => {
  const data = loadAnalytics(slug)
  const dayKey = getDayKey()
  ensureDaily(data, dayKey)
  data.totalViews += 1
  data.daily[dayKey].views += 1
  updateUniqueVisitors(slug, data)
  saveAnalytics(slug, data)
}

export const recordPortfolioClick = (slug: string, section: string) => {
  const data = loadAnalytics(slug)
  const dayKey = getDayKey()
  ensureDaily(data, dayKey)
  data.clickThroughs += 1
  data.daily[dayKey].clicks += 1
  data.sectionClicks[section] = (data.sectionClicks[section] || 0) + 1
  saveAnalytics(slug, data)
}

const recordPortfolioSession = (slug: string, durationMs: number) => {
  if (durationMs < 500) return
  const data = loadAnalytics(slug)
  const dayKey = getDayKey()
  ensureDaily(data, dayKey)
  data.totalSessionMs += durationMs
  data.totalSessions += 1
  data.daily[dayKey].totalSessionMs += durationMs
  data.daily[dayKey].sessions += 1
  data.avgSessionMs = data.totalSessions
    ? Math.round(data.totalSessionMs / data.totalSessions)
    : 0
  saveAnalytics(slug, data)
}

export const startPortfolioSession = (slug: string) => {
  if (typeof window === 'undefined') return () => undefined
  const startedAt = Date.now()
  let ended = false

  const finalize = () => {
    if (ended) return
    ended = true
    recordPortfolioSession(slug, Date.now() - startedAt)
  }

  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') finalize()
  }

  window.addEventListener('pagehide', finalize)
  document.addEventListener('visibilitychange', onVisibilityChange)

  return () => {
    window.removeEventListener('pagehide', finalize)
    document.removeEventListener('visibilitychange', onVisibilityChange)
    finalize()
  }
}
