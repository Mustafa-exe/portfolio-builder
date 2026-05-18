'use client'

import { useState, useEffect } from 'react'
import { onAuthStateChanged, updateProfile, updateEmail, updatePassword, deleteUser, User } from 'firebase/auth'
import { auth } from '@/lib/firebase/config'
import { useRouter } from 'next/navigation'
import { Settings as SettingsIcon, User as UserIcon, Shield, Trash2, Globe, Download, Check } from 'lucide-react'

export default function SettingsPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [displayName, setDisplayName] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [slug, setSlug] = useState<string | null>(null)
  const [customSlug, setCustomSlug] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!auth) return
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      if (u) {
        setDisplayName(u.displayName || '')
        const s = localStorage.getItem(`portfolio_slug_${u.uid}`)
        setSlug(s)
        setCustomSlug(s || '')
      }
    })
    return () => unsub()
  }, [])

  const handleSaveProfile = async () => {
    if (!user || !auth) return
    setError(null)
    try {
      if (displayName !== user.displayName) {
        await updateProfile(user, { displayName })
      }
      if (newPassword) {
        await updatePassword(user, newPassword)
        setNewPassword('')
      }
      // Update slug if changed
      if (customSlug && customSlug !== slug && user) {
        const cleanSlug = customSlug.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/^-|-$/g, '')
        if (cleanSlug) {
          // Move published data to new slug
          if (slug) {
            const oldData = localStorage.getItem(`published_${slug}`)
            if (oldData) {
              localStorage.setItem(`published_${cleanSlug}`, oldData)
              localStorage.removeItem(`published_${slug}`)
            }
          }
          localStorage.setItem(`portfolio_slug_${user.uid}`, cleanSlug)
          setSlug(cleanSlug)
          setCustomSlug(cleanSlug)
        }
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    }
  }

  const handleExportData = () => {
    if (!user) return
    const data = localStorage.getItem(`portfolio_${user.uid}`)
    if (!data) return
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleDeleteAccount = async () => {
    if (!user || !auth) return
    const confirmed = window.confirm('Are you sure you want to delete your account? This action is irreversible.')
    if (!confirmed) return
    try {
      // Clean up localStorage
      localStorage.removeItem(`portfolio_${user.uid}`)
      if (slug) {
        localStorage.removeItem(`published_${slug}`)
        localStorage.removeItem(`portfolio_slug_${user.uid}`)
      }
      await deleteUser(user)
      router.replace('/')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete account. You may need to re-authenticate.')
    }
  }

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><SettingsIcon className="w-5 h-5 text-primary" /> Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your account and portfolio settings</p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">{error}</div>
      )}

      {/* Profile Settings */}
      <section className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-4">
        <h2 className="font-semibold flex items-center gap-2"><UserIcon className="w-4 h-4 text-primary" /> Account</h2>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</label>
            <input type="email" value={user?.email || ''} disabled className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm mt-1 opacity-60 cursor-not-allowed" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Display Name</label>
            <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name" className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm mt-1 outline-none focus:ring-1 focus:ring-primary/50" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">New Password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Leave blank to keep current" className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm mt-1 outline-none focus:ring-1 focus:ring-primary/50" />
          </div>
        </div>
      </section>

      {/* Portfolio URL */}
      <section className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-4">
        <h2 className="font-semibold flex items-center gap-2"><Globe className="w-4 h-4 text-primary" /> Portfolio URL</h2>
        <div>
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Custom Slug</label>
          <div className="flex items-center mt-1">
            <span className="text-sm text-muted-foreground bg-secondary px-3 py-2 rounded-l-lg border border-r-0 border-border">localhost:3000/</span>
            <input type="text" value={customSlug} onChange={(e) => setCustomSlug(e.target.value)} placeholder="your-name" className="flex-1 bg-background border border-border rounded-r-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary/50" />
          </div>
          <p className="text-xs text-muted-foreground mt-1">Only lowercase letters, numbers, and hyphens allowed</p>
        </div>
      </section>

      {/* Save Button */}
      <button onClick={handleSaveProfile} className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-primary/90 transition-all">
        {saved ? <Check className="w-4 h-4" /> : <SettingsIcon className="w-4 h-4" />}
        {saved ? 'Saved!' : 'Save Changes'}
      </button>

      {/* Data & Danger */}
      <section className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-4">
        <h2 className="font-semibold flex items-center gap-2"><Shield className="w-4 h-4 text-primary" /> Data & Privacy</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={handleExportData} className="flex items-center gap-2 border border-border px-4 py-2 rounded-lg text-sm font-medium hover:bg-secondary transition-colors">
            <Download className="w-4 h-4" /> Export Data
          </button>
          <button onClick={handleDeleteAccount} className="flex items-center gap-2 border border-destructive/30 text-destructive px-4 py-2 rounded-lg text-sm font-medium hover:bg-destructive/10 transition-colors">
            <Trash2 className="w-4 h-4" /> Delete Account
          </button>
        </div>
      </section>
    </div>
  )
}
