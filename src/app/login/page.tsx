'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth, missingFirebaseEnv } from '@/lib/firebase/config'
import { Sparkles, ArrowRight, GitBranch } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    try {
      if (!auth) {
        const missing = missingFirebaseEnv.length > 0 ? ` Missing: ${missingFirebaseEnv.join(', ')}.` : ''
        const troubleshooting = missingFirebaseEnv.length > 0 
          ? ' Check: (1) .env.local exists with NEXT_PUBLIC_FIREBASE_* variables, (2) dev server was restarted after adding .env.local, (3) for Vercel: environment variables are set in dashboard.'
          : ''
        setError(`Firebase is not configured.${missing}${troubleshooting}`)
        return
      }
      await signInWithEmailAndPassword(auth, email, password)
      router.replace('/dashboard')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Login failed. Please try again.'
      const codeMatch = message.match(/\(auth\/([^\)]+)\)/)
      const code = codeMatch?.[1]
      const friendlyMessage = (() => {
        switch (code) {
          case 'invalid-api-key':
          case 'api-key-not-valid':
            return 'Firebase API key is missing or invalid. Check .env.local and restart the dev server.'
          case 'operation-not-allowed':
            return 'Email/password sign-in is disabled in Firebase Auth.'
          case 'user-not-found':
          case 'wrong-password':
            return 'Invalid email or password.'
          case 'invalid-email':
            return 'Please enter a valid email address.'
          default:
            return message.replace('Firebase: ', '').replace(/ \(auth\/.*\)\.?/, '')
        }
      })()
      setError(friendlyMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-secondary/20 blur-[120px] rounded-full pointer-events-none" />

      <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 hover:opacity-80 transition-opacity">
        <Sparkles className="w-5 h-5 text-primary" />
        <span className="font-bold tracking-tight">PortfolioBuilder</span>
      </Link>

      <div className="w-full max-w-md z-10 animate-fade-in">
        <div className="glass p-8 md:p-10 rounded-[2rem]">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome Back</h1>
            <p className="text-muted-foreground text-sm">Sign in to your workspace</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground ml-1">Email Address</label>
              <input
                id="login-email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                required
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-sm font-medium text-foreground">Password</label>
                <Link href="#" className="text-xs text-primary hover:underline">Forgot?</Link>
              </div>
              <input
                id="login-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                required
              />
            </div>

            <button
              id="login-submit"
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-medium mt-6 hover:bg-primary/90 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign In <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 flex items-center gap-4 before:flex-1 before:h-px before:bg-border after:flex-1 after:h-px after:bg-border">
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Or continue with</span>
          </div>

          <div className="mt-6 flex gap-4">
            <button className="flex-1 bg-background border border-border py-3 rounded-xl hover:bg-secondary/50 transition-colors flex items-center justify-center gap-2 text-sm font-medium">
              <GitBranch className="w-4 h-4" /> GitHub
            </button>
            <button className="flex-1 bg-background border border-border py-3 rounded-xl hover:bg-secondary/50 transition-colors flex items-center justify-center gap-2 text-sm font-medium">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Google
            </button>
          </div>
        </div>

        <p className="text-center mt-8 text-sm text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="text-primary font-medium hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  )
}
