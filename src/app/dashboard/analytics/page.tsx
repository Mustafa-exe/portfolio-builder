'use client'

import { useState, useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '@/lib/firebase/config'
import { AnalyticsData, EMPTY_ANALYTICS, loadAnalytics } from '@/lib/analytics'
import { Eye, MousePointer, Clock, TrendingUp, BarChart3, Globe } from 'lucide-react'

export default function AnalyticsPage() {
  const [username, setUsername] = useState<string | null>(null)
  const [analytics, setAnalytics] = useState<AnalyticsData>(EMPTY_ANALYTICS)

  useEffect(() => {
    if (!auth) return
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u) {
        const slug = localStorage.getItem(`portfolio_slug_${u.uid}`)
        setUsername(slug)
      }
    })
    return () => unsub()
  }, [])

  useEffect(() => {
    if (!username) return
    const refresh = () => setAnalytics(loadAnalytics(username))
    refresh()
    const onStorage = (event: StorageEvent) => {
      if (event.key === `portfolio_analytics_${username}`) refresh()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [username])

  const formatNumber = (value: number) => new Intl.NumberFormat().format(value)
  const formatDuration = (ms: number) => {
    const totalSeconds = Math.max(0, Math.round(ms / 1000))
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes}m ${seconds}s`
  }

  const getDayKey = (offset: number) => {
    const d = new Date()
    d.setDate(d.getDate() - offset)
    return d.toISOString().slice(0, 10)
  }

  const getTotals = (startOffset: number, endOffset: number) => {
    let views = 0
    let clicks = 0
    let sessionMs = 0
    let sessions = 0
    for (let i = startOffset; i <= endOffset; i += 1) {
      const dayKey = getDayKey(i)
      const day = analytics.daily[dayKey]
      if (!day) continue
      views += day.views
      clicks += day.clicks
      sessionMs += day.totalSessionMs
      sessions += day.sessions
    }
    return { views, clicks, sessionMs, sessions }
  }

  const percentChange = (current: number, previous: number) => {
    if (previous === 0) return current === 0 ? 0 : 100
    return Math.round(((current - previous) / previous) * 100)
  }

  const currentWeek = getTotals(0, 6)
  const previousWeek = getTotals(7, 13)
  const viewChange = percentChange(currentWeek.views, previousWeek.views)
  const clickChange = percentChange(currentWeek.clicks, previousWeek.clicks)
  const sessionChange = percentChange(currentWeek.sessions, previousWeek.sessions)
  const currentAvg = currentWeek.sessions ? currentWeek.sessionMs / currentWeek.sessions : 0
  const previousAvg = previousWeek.sessions ? previousWeek.sessionMs / previousWeek.sessions : 0
  const avgChange = percentChange(Math.round(currentAvg), Math.round(previousAvg))

  const stats = [
    { label: 'Total Views', value: formatNumber(analytics.totalViews), change: viewChange, icon: Eye, color: '#3b82f6' },
    { label: 'Unique Visitors', value: formatNumber(analytics.uniqueVisitors), change: sessionChange, icon: Globe, color: '#8b5cf6' },
    { label: 'Click-throughs', value: formatNumber(analytics.clickThroughs), change: clickChange, icon: MousePointer, color: '#10b981' },
    { label: 'Avg. Time', value: formatDuration(analytics.avgSessionMs), change: avgChange, icon: Clock, color: '#f59e0b' },
  ]

  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const offset = 6 - index
    const date = new Date()
    date.setDate(date.getDate() - offset)
    const key = date.toISOString().slice(0, 10)
    const dayLabel = date.toLocaleDateString('en-US', { weekday: 'short' })
    return { day: dayLabel, views: analytics.daily[key]?.views || 0 }
  })
  const maxViews = Math.max(...weeklyData.map((d) => d.views), 1)

  const sectionDefaults = [
    { path: '/', label: 'Homepage' },
    { path: '#work', label: 'Projects Section' },
    { path: '#contact', label: 'Contact Section' },
    { path: '#exp', label: 'Experience Section' },
  ]
  const sectionClicks = analytics.sectionClicks || {}
  const hasClicks = Object.values(sectionClicks).some((value) => value > 0)
  const topPages = sectionDefaults
    .map((item) => ({
      ...item,
      views: item.label === 'Homepage' ? analytics.totalViews : (sectionClicks[item.label] || 0),
    }))
    .sort((a, b) => (hasClicks ? b.views - a.views : 0))
  const topPagesMax = Math.max(...topPages.map((page) => page.views), 1)

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {username ? (
            <>Tracking performance for <a href={`/${username}`} target="_blank" className="text-primary hover:underline">/{username}</a></>
          ) : (
            'Publish your portfolio to start tracking analytics'
          )}
        </p>
        {username && analytics.totalViews === 0 && (
          <p className="text-xs text-muted-foreground mt-2">No activity yet. Open your portfolio to start tracking views and clicks.</p>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-card border border-border rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: stat.color + '15' }}>
                <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
              </div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${stat.change < 0 ? 'text-rose-500 bg-rose-500/10' : 'text-emerald-500 bg-emerald-500/10'}`}>
                {stat.change > 0 ? '+' : ''}{stat.change}%
              </span>
            </div>
            <div>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Chart + Top Pages */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Bar Chart */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-4 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" /> Weekly Views</h2>
            <select className="text-xs bg-secondary border border-border rounded-lg px-2 py-1 outline-none">
              <option>This Week</option><option>Last Week</option><option>This Month</option>
            </select>
          </div>
          <div className="flex items-end gap-2 sm:gap-4 h-48">
            {weeklyData.map((d) => (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full rounded-t-lg transition-all duration-500 hover:opacity-80"
                  style={{ height: `${(d.views / maxViews) * 100}%`, backgroundColor: '#3b82f6', minHeight: '8px' }} />
                <span className="text-[10px] text-muted-foreground font-medium">{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Pages */}
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> Top Sections</h2>
          <div className="space-y-3">
            {topPages.map((page, i) => (
              <div key={page.path} className="flex items-center gap-3">
                <span className="text-xs font-bold text-muted-foreground w-5">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{page.label}</div>
                  <div className="w-full bg-secondary rounded-full h-1.5 mt-1">
                    <div className="h-full rounded-full transition-all" style={{ width: `${(page.views / topPagesMax) * 100}%`, backgroundColor: '#3b82f6' }} />
                  </div>
                </div>
                <span className="text-xs text-muted-foreground font-medium">{page.views}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground text-center py-4">Analytics updates when your published portfolio is viewed and interacted with.</p>
    </div>
  )
}
