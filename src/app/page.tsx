import Link from 'next/link'
import { ArrowRight, Sparkles, Layers, LayoutTemplate, ShieldCheck } from 'lucide-react'
import ThemeToggle from '@/components/theme-toggle'

export default function Home() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col">
      {/* Abstract Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-secondary/30 blur-[120px] rounded-full pointer-events-none" />

      {/* Navigation */}
      <header className="fixed top-0 w-full z-50 glass border-b-0 border-white/5 bg-background/50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="font-bold text-lg tracking-tight">PortfolioBuilder</span>
          </div>
          <nav className="hidden md:flex gap-8 text-sm font-medium text-muted-foreground">
            <Link href="#features" className="hover:text-foreground transition-colors">Features</Link>
            <Link href="#templates" className="hover:text-foreground transition-colors">Templates</Link>
            <Link href="#pricing" className="hover:text-foreground transition-colors">Pricing</Link>
          </nav>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">
              Sign In
            </Link>
            <Link href="/signup" className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-full hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/25">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center pt-32 pb-20 px-4 text-center z-10 animate-slide-up">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/50 border border-border text-sm text-muted-foreground mb-8">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          Next.js + Firebase Architecture
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl text-balance bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70 mb-6">
          Build your professional presence in <span className="text-primary italic">real-time</span>.
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 text-balance">
          The ultra-fast, minimalist editor designed for creators who value precision and invisible excellence. Drag, drop, and publish instantly.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center w-full">
          <Link href="/signup" className="w-full sm:w-auto flex items-center justify-center gap-2 bg-foreground text-background px-8 py-4 rounded-full font-medium hover:bg-foreground/90 transition-all text-lg shadow-xl">
            Start Building Free
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link href="#demo" className="w-full sm:w-auto flex items-center justify-center gap-2 bg-secondary text-secondary-foreground px-8 py-4 rounded-full font-medium hover:bg-secondary/80 transition-all text-lg">
            View Live Demo
          </Link>
        </div>

        {/* Feature Cards Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mt-24">
          <div className="glass p-6 rounded-2xl flex flex-col items-start text-left">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
              <Layers className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Live Split-Screen</h3>
            <p className="text-muted-foreground text-sm">See changes instantly as you type. No refreshing, no waiting. True WYSIWYG experience.</p>
          </div>
          <div className="glass p-6 rounded-2xl flex flex-col items-start text-left">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Enterprise Security</h3>
            <p className="text-muted-foreground text-sm">Powered by Firebase Auth and Firestore Security Rules. Your data is protected by default.</p>
          </div>
          <div className="glass p-6 rounded-2xl flex flex-col items-start text-left">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
              <LayoutTemplate className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Stunning Templates</h3>
            <p className="text-muted-foreground text-sm">Start with beautifully crafted templates designed for conversion and aesthetics.</p>
          </div>
        </div>
      </main>
    </div>
  )
}
