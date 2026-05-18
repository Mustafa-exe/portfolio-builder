'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { onAuthStateChanged, User } from 'firebase/auth'
import { auth } from '@/lib/firebase/config'
import {
  Monitor, Smartphone, Plus, Trash2, X,
  Briefcase, Code, User as UserIcon, FolderOpen, Rocket, Check, Loader2, Palette,
  Trophy, BadgeCheck, FileText
} from 'lucide-react'
import { FONT_OPTIONS, getFontStack } from '@/lib/fonts'
import { PORTFOLIO_THEME_PRESETS, getPortfolioThemePreset, type PortfolioThemeId } from '@/lib/portfolio-themes'

/* ── Types ────────────────────────────────────────────────── */
interface Project { id: string; title: string; description: string; link: string; image: string }
interface Experience { id: string; company: string; role: string; duration: string; description: string }
interface Award { id: string; title: string; issuer: string; date: string; description: string }
interface Certification { id: string; name: string; issuer: string; date: string; credentialUrl: string }
interface DocumentItem { id: string; title: string; issuer: string; date: string; url: string }
interface ThemeConfig { preset: PortfolioThemeId; accentColor: string; fontFamily: string; layout: 'minimal' | 'bold' }
interface PortfolioData {
  profile: { name: string; role: string; bio: string; avatarUrl: string }
  projects: Project[]
  experience: Experience[]
  awards: Award[]
  certifications: Certification[]
  documents: DocumentItem[]
  skills: string[]
  theme: ThemeConfig
}

/* ── Helpers ──────────────────────────────────────────────── */
let _c = Date.now()
const uid = () => String(++_c)

const DEFAULT_PRESET = getPortfolioThemePreset()
const DEFAULT_THEME: ThemeConfig = {
  preset: DEFAULT_PRESET.id,
  accentColor: DEFAULT_PRESET.defaultAccent,
  fontFamily: DEFAULT_PRESET.defaultFont,
  layout: DEFAULT_PRESET.defaultLayout,
}

const EMPTY: PortfolioData = {
  profile: { name: '', role: '', bio: '', avatarUrl: '' },
  projects: [], experience: [], awards: [], certifications: [], documents: [], skills: [],
  theme: DEFAULT_THEME,
}

const ACCENT_COLORS = [
  { name: 'Indigo', value: '#5b7cfa' },
  { name: 'Windows Blue', value: '#0057d8' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Sky', value: '#38bdf8' },
  { name: 'Violet', value: '#8b5cf6' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Copper', value: '#d97706' },
  { name: 'Cyan', value: '#06b6d4' },
  { name: 'Bright Cyan', value: '#22d3ee' },
]

const MAX_IMAGE_BYTES = 2 * 1024 * 1024

/* ═══════════════════════════════════════════════════════════ */
export default function DashboardEditor() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [data, setData] = useState<PortfolioData>(EMPTY)
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop')
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor')
  const [newSkill, setNewSkill] = useState('')
  const [showSkillInput, setShowSkillInput] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [published, setPublished] = useState(false)
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null)
  const [publishError, setPublishError] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const [activeSection, setActiveSection] = useState<'profile' | 'projects' | 'experience' | 'awards' | 'certifications' | 'documents' | 'skills' | 'theme'>('profile')
  const [guestId, setGuestId] = useState<string | null>(null)

  const activeId = user?.uid || guestId

  /* ── Guest id for local publishing ─────────────────────── */
  useEffect(() => {
    if (typeof window === 'undefined') return
    const key = 'portfolio_guest_id'
    let stored = window.localStorage.getItem(key)
    if (!stored) {
      const fallback = `guest_${Math.random().toString(36).slice(2, 10)}`
      stored = globalThis.crypto?.randomUUID?.() || fallback
      window.localStorage.setItem(key, stored)
    }
    setGuestId(stored)
  }, [])

  /* ── Auth state ────────────────────────────────────────── */
  useEffect(() => {
    if (!auth) { setAuthLoading(false); return }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setAuthLoading(false)
    })
    return () => unsub()
  }, [])

  /* ── Load from localStorage ────────────────────────────── */
  useEffect(() => {
    if (!activeId) return
    const saved = localStorage.getItem(`portfolio_${activeId}`)
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as PortfolioData
        setData({ ...EMPTY, ...parsed, theme: { ...DEFAULT_THEME, ...(parsed.theme || {}) } })
      } catch {
        setData(EMPTY)
      }
    } else {
      setData(EMPTY)
    }
    const slug = localStorage.getItem(`portfolio_slug_${activeId}`)
    setPublishedSlug(slug || null)
  }, [activeId])

  /* ── Auto-save to localStorage ──────────────────────────── */
  useEffect(() => {
    if (!activeId) return
    const timer = setTimeout(() => {
      localStorage.setItem(`portfolio_${activeId}`, JSON.stringify(data))
    }, 500)
    return () => clearTimeout(timer)
  }, [data, activeId])

  /* ── Publish (localStorage-based for instant results) ───── */
  const handlePublish = useCallback(async () => {
    if (!activeId) {
      setPublishError('Unable to publish right now.')
      return
    }
    if (!data.profile.name.trim()) {
      setPublishError('Add your name before publishing.')
      return
    }
    setPublishing(true)
    setPublishError(null)
    try {
      const storedSlug = localStorage.getItem(`portfolio_slug_${activeId}`)
      const nameSlug = data.profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      const slug = (storedSlug && storedSlug.trim()) || nameSlug || activeId.slice(0, 8)
      // Save published portfolio data under the slug
      localStorage.setItem(
        `published_${slug}`,
        JSON.stringify({ ...data, publishedAt: new Date().toISOString(), userId: activeId, isGuest: !user })
      )
      localStorage.setItem(`portfolio_slug_${activeId}`, slug)
      setPublishedSlug(slug)
      setPublished(true)
      setTimeout(() => setPublished(false), 3000)
    } catch (e) {
      console.error('Publish failed:', e)
      setPublishError('Publish failed. Please try again.')
    } finally {
      setPublishing(false)
    }
  }, [activeId, data, user])

  /* ── Data updaters ──────────────────────────────────────── */
  const updateProfile = (key: keyof PortfolioData['profile'], val: string) =>
    setData((p) => ({ ...p, profile: { ...p.profile, [key]: val } }))
  const updateTheme = (key: keyof ThemeConfig, val: string) =>
    setData((p) => ({ ...p, theme: { ...p.theme, [key]: val } }))
  const applyThemePreset = (presetId: PortfolioThemeId) => {
    const preset = getPortfolioThemePreset(presetId)
    setData((p) => ({
      ...p,
      theme: {
        ...p.theme,
        preset: preset.id,
        accentColor: preset.defaultAccent,
        fontFamily: preset.defaultFont,
        layout: preset.defaultLayout,
      },
    }))
  }

  const addProject = () => setData((p) => ({ ...p, projects: [...p.projects, { id: uid(), title: '', description: '', link: '', image: '' }] }))
  const updateProject = (id: string, key: keyof Project, val: string) => setData((p) => ({ ...p, projects: p.projects.map((x) => (x.id === id ? { ...x, [key]: val } : x)) }))
  const removeProject = (id: string) => setData((p) => ({ ...p, projects: p.projects.filter((x) => x.id !== id) }))

  const addExperience = () => setData((p) => ({ ...p, experience: [...p.experience, { id: uid(), company: '', role: '', duration: '', description: '' }] }))
  const updateExperience = (id: string, key: keyof Experience, val: string) => setData((p) => ({ ...p, experience: p.experience.map((x) => (x.id === id ? { ...x, [key]: val } : x)) }))
  const removeExperience = (id: string) => setData((p) => ({ ...p, experience: p.experience.filter((x) => x.id !== id) }))

  const addAward = () => setData((p) => ({ ...p, awards: [...p.awards, { id: uid(), title: '', issuer: '', date: '', description: '' }] }))
  const updateAward = (id: string, key: keyof Award, val: string) => setData((p) => ({ ...p, awards: p.awards.map((x) => (x.id === id ? { ...x, [key]: val } : x)) }))
  const removeAward = (id: string) => setData((p) => ({ ...p, awards: p.awards.filter((x) => x.id !== id) }))

  const addCertification = () => setData((p) => ({ ...p, certifications: [...p.certifications, { id: uid(), name: '', issuer: '', date: '', credentialUrl: '' }] }))
  const updateCertification = (id: string, key: keyof Certification, val: string) => setData((p) => ({ ...p, certifications: p.certifications.map((x) => (x.id === id ? { ...x, [key]: val } : x)) }))
  const removeCertification = (id: string) => setData((p) => ({ ...p, certifications: p.certifications.filter((x) => x.id !== id) }))

  const addDocument = () => setData((p) => ({ ...p, documents: [...p.documents, { id: uid(), title: '', issuer: '', date: '', url: '' }] }))
  const updateDocument = (id: string, key: keyof DocumentItem, val: string) => setData((p) => ({ ...p, documents: p.documents.map((x) => (x.id === id ? { ...x, [key]: val } : x)) }))
  const removeDocument = (id: string) => setData((p) => ({ ...p, documents: p.documents.filter((x) => x.id !== id) }))

  const addSkill = () => { const t = newSkill.trim(); if (!t || data.skills.includes(t)) return; setData((p) => ({ ...p, skills: [...p.skills, t] })); setNewSkill(''); setShowSkillInput(false) }
  const removeSkill = (s: string) => setData((p) => ({ ...p, skills: p.skills.filter((x) => x !== s) }))

  const handleImageFile = (file: File | undefined, onLoad: (dataUrl: string) => void) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setImageError('Please choose an image file.')
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setImageError('Image must be smaller than 2MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoad(reader.result)
        setImageError(null)
      }
    }
    reader.onerror = () => setImageError('Image upload failed. Try another file.')
    reader.readAsDataURL(file)
  }

  const handleAvatarUpload = (file?: File) => handleImageFile(file, (dataUrl) => updateProfile('avatarUrl', dataUrl))
  const handleProjectImageUpload = (id: string, file?: File) => handleImageFile(file, (dataUrl) => updateProject(id, 'image', dataUrl))

  if (authLoading) return <div className="h-full flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" /></div>

  /* ── Section buttons ────────────────────────────────────── */
  const sections = [
    { key: 'profile' as const, icon: UserIcon, label: 'Profile' },
    { key: 'projects' as const, icon: FolderOpen, label: 'Projects' },
    { key: 'experience' as const, icon: Briefcase, label: 'Experience' },
    { key: 'awards' as const, icon: Trophy, label: 'Awards' },
    { key: 'certifications' as const, icon: BadgeCheck, label: 'Certifications' },
    { key: 'documents' as const, icon: FileText, label: 'Documents' },
    { key: 'skills' as const, icon: Code, label: 'Skills' },
    { key: 'theme' as const, icon: Palette, label: 'Theme' },
  ]

  const previewProjects = data.projects.slice(0, 3)
  const previewHasMoreProjects = data.projects.length > previewProjects.length

  return (
    <div className="h-full flex flex-col md:flex-row overflow-hidden">

      {/* ── EDITOR ─────────────────────────────────────────── */}
      <div className={`w-full md:w-[420px] lg:w-[460px] h-full border-r border-border bg-background flex flex-col overflow-y-auto md:overflow-auto md:resize-x md:min-w-[320px] md:max-w-[720px] ${mobileView === 'preview' ? 'hidden md:flex' : 'flex'}`}>

        {/* Publish bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 border-b border-border bg-card/50 shrink-0">
          <div className="min-w-0 text-xs">
            {publishError ? (
              <span className="text-destructive">{publishError}</span>
            ) : publishedSlug ? (
              <a href={`/${publishedSlug}`} target="_blank" className="text-primary font-medium hover:underline truncate block">/{publishedSlug} — Live ✓</a>
            ) : (
              <span className="text-muted-foreground">Not published yet</span>
            )}
            {!user && !publishError && (
              <div className="text-[10px] text-muted-foreground mt-1">Local publish only on this device.</div>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {publishedSlug && (
              <button
                type="button"
                onClick={() => window.open(`/${publishedSlug}`, '_blank')}
                className="px-3 py-2 rounded-lg text-xs font-medium border border-border hover:border-foreground transition-colors"
              >
                Open
              </button>
            )}
            <button onClick={handlePublish} disabled={publishing || !data.profile.name.trim()}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-all disabled:opacity-50 shrink-0">
              {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : published ? <Check className="w-4 h-4" /> : <Rocket className="w-4 h-4" />}
              {publishing ? 'Publishing…' : published ? 'Done!' : 'Publish'}
            </button>
          </div>

          <div className="flex md:hidden w-full">
            <div className="flex w-full bg-secondary/60 p-1 rounded-lg border border-border">
              <button
                type="button"
                onClick={() => setMobileView('editor')}
                className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-all ${mobileView === 'editor' ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}
              >
                Editor
              </button>
              <button
                type="button"
                onClick={() => setMobileView('preview')}
                className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-all ${mobileView === 'preview' ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}
              >
                Preview
              </button>
            </div>
          </div>
        </div>

        {/* Section tabs */}
        <div className="flex border-b border-border shrink-0 overflow-x-auto">
          {sections.map((s) => (
            <button key={s.key} onClick={() => setActiveSection(s.key)}
              className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium whitespace-nowrap transition-colors border-b-2 ${
                activeSection === s.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}>
              <s.icon className="w-3.5 h-3.5" />{s.label}
            </button>
          ))}
        </div>

        {/* Section content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">

          {/* ─── Profile ──────────────────────────────────── */}
          {activeSection === 'profile' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-secondary overflow-hidden shrink-0 flex items-center justify-center text-muted-foreground font-bold">
                  {data.profile.avatarUrl ? <img src={data.profile.avatarUrl} alt="" className="w-full h-full object-cover" /> : (data.profile.name ? data.profile.name.split(' ').map((n) => n[0]).join('') : '?')}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Full Name</label>
                  <input type="text" value={data.profile.name} onChange={(e) => updateProfile('name', e.target.value)} placeholder="Your full name" className="w-full bg-transparent border-b border-border/50 focus:border-primary pb-1 outline-none text-sm font-medium" />
                </div>
              </div>
              <div><label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Role</label><input type="text" value={data.profile.role} onChange={(e) => updateProfile('role', e.target.value)} placeholder="e.g. Full-Stack Developer" className="w-full bg-transparent border-b border-border/50 focus:border-primary pb-1 outline-none text-sm" /></div>
              <div className="space-y-2">
                <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Avatar</label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-border/60 bg-secondary/40 text-xs font-medium hover:bg-secondary/60 transition-colors cursor-pointer">
                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => handleAvatarUpload(e.target.files?.[0])} />
                    Upload image
                  </label>
                  {data.profile.avatarUrl && (
                    <button type="button" onClick={() => updateProfile('avatarUrl', '')} className="text-xs text-muted-foreground hover:text-destructive">
                      Remove
                    </button>
                  )}
                  <span className="text-[10px] text-muted-foreground">JPG/PNG, max 2MB</span>
                </div>
                {imageError && <div className="text-xs text-destructive">{imageError}</div>}
              </div>
              <div><label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider flex justify-between">Bio <span>{data.profile.bio.length}/300</span></label>
                <textarea value={data.profile.bio} onChange={(e) => updateProfile('bio', e.target.value)} placeholder="Write a short bio…" maxLength={300} className="w-full bg-secondary/30 border border-border/50 rounded-xl p-3 outline-none text-sm resize-y min-h-24 max-h-56 focus:ring-1 focus:ring-primary/50 mt-1" />
              </div>
            </div>
          )}

          {/* ─── Projects ─────────────────────────────────── */}
          {activeSection === 'projects' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center"><span className="text-sm font-medium">{data.projects.length} project(s)</span><button onClick={addProject} className="text-primary hover:bg-primary/10 p-1.5 rounded-full"><Plus className="w-4 h-4" /></button></div>
              {imageError && <div className="text-xs text-destructive">{imageError}</div>}
              {data.projects.length === 0 && <button onClick={addProject} className="w-full border-2 border-dashed border-border rounded-xl p-6 flex flex-col items-center gap-2 text-muted-foreground hover:border-primary hover:text-primary transition-colors"><Plus className="w-5 h-5" /><span className="text-sm">Add project</span></button>}
              {data.projects.map((p) => (
                <div key={p.id} className="bg-card/30 border border-border/50 rounded-xl p-3 space-y-2 group relative">
                  <input type="text" value={p.title} onChange={(e) => updateProject(p.id, 'title', e.target.value)} placeholder="Project name" className="w-full bg-transparent font-medium outline-none text-sm" />
                  <input type="text" value={p.link} onChange={(e) => updateProject(p.id, 'link', e.target.value)} placeholder="https://…" className="w-full bg-transparent text-xs text-primary outline-none" />
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-dashed border-border text-xs text-muted-foreground hover:text-foreground hover:border-foreground transition-colors cursor-pointer">
                      <input type="file" accept="image/*" className="sr-only" onChange={(e) => handleProjectImageUpload(p.id, e.target.files?.[0])} />
                      Upload image
                    </label>
                    {p.image && (
                      <button type="button" onClick={() => updateProject(p.id, 'image', '')} className="text-xs text-muted-foreground hover:text-destructive">
                        Remove
                      </button>
                    )}
                  </div>
                  {p.image && <img src={p.image} alt="" className="w-full h-24 object-cover rounded-lg border border-border/60" />}
                  <textarea value={p.description} onChange={(e) => updateProject(p.id, 'description', e.target.value)} placeholder="Description…" className="w-full bg-transparent text-xs text-muted-foreground outline-none resize-y min-h-16" />
                  <button onClick={() => removeProject(p.id)} className="absolute top-2 right-2 text-muted-foreground/40 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
          )}

          {/* ─── Experience ───────────────────────────────── */}
          {activeSection === 'experience' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center"><span className="text-sm font-medium">{data.experience.length} role(s)</span><button onClick={addExperience} className="text-primary hover:bg-primary/10 p-1.5 rounded-full"><Plus className="w-4 h-4" /></button></div>
              {data.experience.length === 0 && <button onClick={addExperience} className="w-full border-2 border-dashed border-border rounded-xl p-6 flex flex-col items-center gap-2 text-muted-foreground hover:border-primary hover:text-primary transition-colors"><Plus className="w-5 h-5" /><span className="text-sm">Add experience</span></button>}
              {data.experience.map((exp) => (
                <div key={exp.id} className="bg-card/30 border border-border/50 rounded-xl p-3 space-y-2 group relative">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input type="text" value={exp.company} onChange={(e) => updateExperience(exp.id, 'company', e.target.value)} placeholder="Company" className="bg-transparent border-b border-border/50 focus:border-primary pb-1 outline-none text-sm" />
                    <input type="text" value={exp.role} onChange={(e) => updateExperience(exp.id, 'role', e.target.value)} placeholder="Role" className="bg-transparent border-b border-border/50 focus:border-primary pb-1 outline-none text-sm" />
                  </div>
                  <input type="text" value={exp.duration} onChange={(e) => updateExperience(exp.id, 'duration', e.target.value)} placeholder="Jan 2022 — Present" className="w-full bg-transparent text-xs outline-none border-b border-border/50 focus:border-primary pb-1" />
                  <textarea value={exp.description} onChange={(e) => updateExperience(exp.id, 'description', e.target.value)} placeholder="What you did…" className="w-full bg-transparent text-xs text-muted-foreground outline-none resize-y min-h-16" />
                  <button onClick={() => removeExperience(exp.id)} className="absolute top-2 right-2 text-muted-foreground/40 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
          )}

          {/* ─── Awards ─────────────────────────────────── */}
          {activeSection === 'awards' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center"><span className="text-sm font-medium">{data.awards.length} award(s)</span><button onClick={addAward} className="text-primary hover:bg-primary/10 p-1.5 rounded-full"><Plus className="w-4 h-4" /></button></div>
              {data.awards.length === 0 && <button onClick={addAward} className="w-full border-2 border-dashed border-border rounded-xl p-6 flex flex-col items-center gap-2 text-muted-foreground hover:border-primary hover:text-primary transition-colors"><Plus className="w-5 h-5" /><span className="text-sm">Add award</span></button>}
              {data.awards.map((award) => (
                <div key={award.id} className="bg-card/30 border border-border/50 rounded-xl p-3 space-y-2 group relative">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input type="text" value={award.title} onChange={(e) => updateAward(award.id, 'title', e.target.value)} placeholder="Award title" className="bg-transparent border-b border-border/50 focus:border-primary pb-1 outline-none text-sm" />
                    <input type="text" value={award.issuer} onChange={(e) => updateAward(award.id, 'issuer', e.target.value)} placeholder="Issuer" className="bg-transparent border-b border-border/50 focus:border-primary pb-1 outline-none text-sm" />
                  </div>
                  <input type="text" value={award.date} onChange={(e) => updateAward(award.id, 'date', e.target.value)} placeholder="Year or date" className="w-full bg-transparent text-xs outline-none border-b border-border/50 focus:border-primary pb-1" />
                  <textarea value={award.description} onChange={(e) => updateAward(award.id, 'description', e.target.value)} placeholder="Short summary..." className="w-full bg-transparent text-xs text-muted-foreground outline-none resize-y min-h-16" />
                  <button onClick={() => removeAward(award.id)} className="absolute top-2 right-2 text-muted-foreground/40 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
          )}

          {/* ─── Certifications ─────────────────────────── */}
          {activeSection === 'certifications' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center"><span className="text-sm font-medium">{data.certifications.length} certification(s)</span><button onClick={addCertification} className="text-primary hover:bg-primary/10 p-1.5 rounded-full"><Plus className="w-4 h-4" /></button></div>
              {data.certifications.length === 0 && <button onClick={addCertification} className="w-full border-2 border-dashed border-border rounded-xl p-6 flex flex-col items-center gap-2 text-muted-foreground hover:border-primary hover:text-primary transition-colors"><Plus className="w-5 h-5" /><span className="text-sm">Add certification</span></button>}
              {data.certifications.map((cert) => (
                <div key={cert.id} className="bg-card/30 border border-border/50 rounded-xl p-3 space-y-2 group relative">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input type="text" value={cert.name} onChange={(e) => updateCertification(cert.id, 'name', e.target.value)} placeholder="Certification name" className="bg-transparent border-b border-border/50 focus:border-primary pb-1 outline-none text-sm" />
                    <input type="text" value={cert.issuer} onChange={(e) => updateCertification(cert.id, 'issuer', e.target.value)} placeholder="Issuer" className="bg-transparent border-b border-border/50 focus:border-primary pb-1 outline-none text-sm" />
                  </div>
                  <input type="text" value={cert.date} onChange={(e) => updateCertification(cert.id, 'date', e.target.value)} placeholder="Issued date" className="w-full bg-transparent text-xs outline-none border-b border-border/50 focus:border-primary pb-1" />
                  <input type="text" value={cert.credentialUrl} onChange={(e) => updateCertification(cert.id, 'credentialUrl', e.target.value)} placeholder="Credential URL" className="w-full bg-transparent text-xs text-primary outline-none" />
                  <button onClick={() => removeCertification(cert.id)} className="absolute top-2 right-2 text-muted-foreground/40 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
          )}

          {/* ─── Documents ─────────────────────────────── */}
          {activeSection === 'documents' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center"><span className="text-sm font-medium">{data.documents.length} document(s)</span><button onClick={addDocument} className="text-primary hover:bg-primary/10 p-1.5 rounded-full"><Plus className="w-4 h-4" /></button></div>
              {data.documents.length === 0 && <button onClick={addDocument} className="w-full border-2 border-dashed border-border rounded-xl p-6 flex flex-col items-center gap-2 text-muted-foreground hover:border-primary hover:text-primary transition-colors"><Plus className="w-5 h-5" /><span className="text-sm">Add document</span></button>}
              {data.documents.map((doc) => (
                <div key={doc.id} className="bg-card/30 border border-border/50 rounded-xl p-3 space-y-2 group relative">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input type="text" value={doc.title} onChange={(e) => updateDocument(doc.id, 'title', e.target.value)} placeholder="Document title" className="bg-transparent border-b border-border/50 focus:border-primary pb-1 outline-none text-sm" />
                    <input type="text" value={doc.issuer} onChange={(e) => updateDocument(doc.id, 'issuer', e.target.value)} placeholder="Issuer" className="bg-transparent border-b border-border/50 focus:border-primary pb-1 outline-none text-sm" />
                  </div>
                  <input type="text" value={doc.date} onChange={(e) => updateDocument(doc.id, 'date', e.target.value)} placeholder="Issued date" className="w-full bg-transparent text-xs outline-none border-b border-border/50 focus:border-primary pb-1" />
                  <input type="text" value={doc.url} onChange={(e) => updateDocument(doc.id, 'url', e.target.value)} placeholder="Document URL" className="w-full bg-transparent text-xs text-primary outline-none" />
                  <button onClick={() => removeDocument(doc.id)} className="absolute top-2 right-2 text-muted-foreground/40 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
          )}

          {/* ─── Skills ───────────────────────────────────── */}
          {activeSection === 'skills' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {data.skills.map((s) => (
                  <div key={s} className="bg-primary/10 text-primary border border-primary/20 px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 group">
                    {s}<button onClick={() => removeSkill(s)} className="opacity-0 group-hover:opacity-100 hover:text-destructive transition-all"><X className="w-3 h-3" /></button>
                  </div>
                ))}
                {showSkillInput ? (
                  <div className="flex items-center gap-1">
                    <input autoFocus type="text" value={newSkill} onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') addSkill(); if (e.key === 'Escape') { setShowSkillInput(false); setNewSkill('') } }}
                      placeholder="Skill" className="border border-primary/30 bg-transparent rounded-full px-3 py-1.5 text-xs outline-none w-24" />
                    <button onClick={addSkill} className="text-primary p-1 rounded-full"><Plus className="w-4 h-4" /></button>
                    <button onClick={() => { setShowSkillInput(false); setNewSkill('') }} className="text-muted-foreground p-1 rounded-full"><X className="w-4 h-4" /></button>
                  </div>
                ) : (
                  <button onClick={() => setShowSkillInput(true)} className="border border-dashed border-border text-muted-foreground px-3 py-1.5 rounded-full text-xs font-medium hover:border-foreground hover:text-foreground transition-colors flex items-center gap-1"><Plus className="w-3 h-3" /> Add</button>
                )}
              </div>
            </div>
          )}

          {/* ─── Theme ────────────────────────────────────── */}
          {activeSection === 'theme' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Theme Preset</label>
                <div className="grid grid-cols-1 gap-3">
                  {PORTFOLIO_THEME_PRESETS.map((preset) => {
                    const isActive = data.theme.preset === preset.id
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyThemePreset(preset.id)}
                        className={`w-full text-left rounded-xl border p-3 transition-all ${isActive ? 'border-primary bg-primary/5' : 'border-border hover:border-foreground'}`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`h-12 w-16 rounded-lg border portfolio-root portfolio-theme-${preset.id} portfolio-border flex items-center justify-center`}
                            style={{ fontFamily: getFontStack(preset.defaultFont) }}
                          >
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: preset.defaultAccent }} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold" style={{ fontFamily: getFontStack(preset.defaultFont) }}>{preset.label}</div>
                            <div className="text-xs text-muted-foreground">{preset.description}</div>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Accent Color</label>
                <div className="flex flex-wrap gap-3">
                  {ACCENT_COLORS.map((c) => (
                    <button key={c.value} onClick={() => updateTheme('accentColor', c.value)} title={c.name}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${data.theme.accentColor === c.value ? 'border-foreground scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: c.value }} />
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Font Family</label>
                <div className="grid grid-cols-2 gap-2">
                  {FONT_OPTIONS.map((f) => (
                    <button key={f} onClick={() => updateTheme('fontFamily', f)}
                      className={`px-3 py-2 rounded-lg border text-sm transition-all ${data.theme.fontFamily === f ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-foreground'}`}
                      style={{ fontFamily: getFontStack(f) }}>{f}</button>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Layout Style</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['minimal', 'bold'] as const).map((l) => (
                    <button key={l} onClick={() => updateTheme('layout', l)}
                      className={`px-3 py-2 rounded-lg border text-sm capitalize transition-all ${data.theme.layout === l ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-foreground'}`}>{l}</button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── LIVE PREVIEW ───────────────────────────────────── */}
      <div className={`flex-1 h-full flex-col bg-muted/30 ${mobileView === 'preview' ? 'flex' : 'hidden'} md:flex`}>
        <div className="h-10 border-b border-border flex items-center justify-center gap-4 bg-background/50 backdrop-blur-sm shrink-0">
          <div className="flex bg-secondary/50 p-0.5 rounded-lg border border-border">
            <button onClick={() => setPreviewMode('desktop')} className={`p-1.5 rounded transition-all ${previewMode === 'desktop' ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}><Monitor className="w-3.5 h-3.5" /></button>
            <button onClick={() => setPreviewMode('mobile')} className={`p-1.5 rounded transition-all ${previewMode === 'mobile' ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}><Smartphone className="w-3.5 h-3.5" /></button>
          </div>
        </div>

        <div className="flex-1 overflow-auto flex justify-center p-4">
          <div className={`bg-background shadow-2xl overflow-hidden rounded-xl ring-1 ring-border transition-all duration-500 ${previewMode === 'desktop' ? 'w-full max-w-5xl h-full' : 'w-[390px] h-[844px]'}`}>
            <div className={`h-full overflow-y-auto relative portfolio-root portfolio-theme-${data.theme.preset}`} style={{ fontFamily: getFontStack(data.theme.fontFamily), ['--accent' as string]: data.theme.accentColor }}>
              {data.theme.preset === 'noir' && <div className="portfolio-grid" />}
              {data.theme.preset === 'paper' && <div className="portfolio-paper" />}
              {data.theme.preset === 'glass' && <div className="portfolio-glass" />}
              {data.theme.preset === 'windows' && <div className="portfolio-windows-lines" />}
              <div className="relative max-w-5xl mx-auto px-6 py-12 space-y-16">

                {/* Preview Hero */}
                <header className="space-y-4 max-w-2xl">
                  <div className="flex items-center justify-between">
                    <span className="font-bold tracking-tighter text-lg">{data.profile.name ? data.profile.name.split(' ').map((n) => n[0]).join('.') : '?'}</span>
                    <nav className="text-xs font-medium space-x-4"><a href="#">Work</a><a href="#">About</a></nav>
                  </div>
                  <div className="pt-8">
                    <h1 className={`font-bold tracking-tighter leading-[1.1] mb-3 ${data.theme.layout === 'bold' ? 'text-5xl' : 'text-4xl'}`}>
                      {data.profile.name || 'Your Name'}{' '}
                      <span style={{ color: data.theme.accentColor }} className="italic">{data.profile.role || 'Your Role'}</span>
                    </h1>
                    <p className="text-sm portfolio-muted leading-relaxed max-w-lg">{data.profile.bio || 'Your bio goes here…'}</p>
                  </div>
                </header>

                {/* Preview Projects — 3 cols on desktop */}
                {data.projects.length > 0 && (
                  <section className="space-y-6">
                    <h2 className="text-xs font-bold uppercase tracking-widest pb-2 border-b portfolio-border" style={{ color: data.theme.accentColor }}>Selected Work</h2>
                    <div className={`grid gap-6 ${previewMode === 'desktop' ? 'grid-cols-3' : 'grid-cols-1'}`}>
                      {previewProjects.map((p) => (
                        <article key={p.id} className="group">
                          <div className="rounded-xl overflow-hidden border portfolio-panel aspect-[4/3] mb-3">
                            {p.image ? <img src={p.image} alt={p.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" /> : <div className="w-full h-full flex items-center justify-center"><FolderOpen className="w-8 h-8 portfolio-muted opacity-40" /></div>}
                          </div>
                          <h3 className="font-bold text-sm mb-1 group-hover:underline">{p.title || 'Untitled'}</h3>
                          <p className="text-xs portfolio-muted line-clamp-2">{p.description}</p>
                        </article>
                      ))}
                    </div>
                    {previewHasMoreProjects && (
                      <div className="text-[10px] portfolio-muted">+{data.projects.length - previewProjects.length} more projects</div>
                    )}
                  </section>
                )}

                {/* Preview Experience */}
                {data.experience.length > 0 && (
                  <section className="space-y-4">
                    <h2 className="text-xs font-bold uppercase tracking-widest pb-2 border-b portfolio-border" style={{ color: data.theme.accentColor }}>Experience</h2>
                    {data.experience.map((e) => (
                      <div key={e.id} className="relative pl-5 before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:rounded-full" style={{ ['--tw-before-bg' as string]: data.theme.accentColor }}>
                        <div className="text-[10px] font-medium" style={{ color: data.theme.accentColor }}>{e.duration || 'Duration'}</div>
                        <h3 className="font-bold text-sm">{e.role || 'Role'}</h3>
                        <div className="text-xs portfolio-muted">{e.company || 'Company'}</div>
                      </div>
                    ))}
                  </section>
                )}

                {/* Preview Skills */}
                {data.skills.length > 0 && (
                  <section className="space-y-3">
                    <h2 className="text-xs font-bold uppercase tracking-widest pb-2 border-b portfolio-border" style={{ color: data.theme.accentColor }}>Skills</h2>
                    <div className="flex flex-wrap gap-2">{data.skills.map((s) => <span key={s} className="px-3 py-1 rounded-full border portfolio-pill text-xs">{s}</span>)}</div>
                  </section>
                )}

                {/* Preview Awards */}
                {data.awards.length > 0 && (
                  <section className="space-y-3">
                    <h2 className="text-xs font-bold uppercase tracking-widest pb-2 border-b portfolio-border" style={{ color: data.theme.accentColor }}>Awards</h2>
                    <div className="space-y-2">
                      {data.awards.map((a) => (
                        <div key={a.id}>
                          <div className="text-xs font-semibold">{a.title || 'Award'}</div>
                          <div className="text-[10px] portfolio-muted">{a.issuer || 'Issuer'}{a.date ? ` - ${a.date}` : ''}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Preview Certifications */}
                {data.certifications.length > 0 && (
                  <section className="space-y-3">
                    <h2 className="text-xs font-bold uppercase tracking-widest pb-2 border-b portfolio-border" style={{ color: data.theme.accentColor }}>Certifications</h2>
                    <div className="space-y-2">
                      {data.certifications.map((c) => (
                        <div key={c.id}>
                          <div className="text-xs font-semibold">{c.name || 'Certification'}</div>
                          <div className="text-[10px] portfolio-muted">{c.issuer || 'Issuer'}{c.date ? ` - ${c.date}` : ''}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Preview Documents */}
                {data.documents.length > 0 && (
                  <section className="space-y-3">
                    <h2 className="text-xs font-bold uppercase tracking-widest pb-2 border-b portfolio-border" style={{ color: data.theme.accentColor }}>Documents</h2>
                    <div className="space-y-2">
                      {data.documents.map((d) => (
                        <div key={d.id}>
                          <div className="text-xs font-semibold">{d.title || 'Document'}</div>
                          <div className="text-[10px] portfolio-muted">{d.issuer || 'Issuer'}{d.date ? ` - ${d.date}` : ''}</div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                <footer className="border-t portfolio-border pt-4 pb-6 text-[10px] portfolio-muted flex justify-between">
                  <span>© {new Date().getFullYear()} {data.profile.name || 'You'}</span>
                  <span>Built with PortfolioBuilder</span>
                </footer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
