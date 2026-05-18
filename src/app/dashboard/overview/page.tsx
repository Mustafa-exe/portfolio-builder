import Link from 'next/link'
import {
  ArrowRight,
  Check,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Palette,
  PieChart,
  Rocket,
  Sparkles,
} from 'lucide-react'
import { getFontStack } from '@/lib/fonts'

export default function DashboardOverviewPage() {
  return (
    <div className="h-full overflow-y-auto">
      <div className="relative isolate px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-16 -left-16 h-56 w-56 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="absolute top-24 right-0 h-72 w-72 rounded-full bg-amber-300/20 blur-3xl" />
          <div className="absolute bottom-6 left-1/3 h-64 w-64 rounded-full bg-sky-400/20 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(15,23,42,0.08),_transparent_65%)] dark:bg-[radial-gradient(circle_at_top,_rgba(148,163,184,0.12),_transparent_65%)]" />
        </div>

        <div className="relative z-10 space-y-12" style={{ fontFamily: getFontStack('DM Sans') }}>
          <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] items-start">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                <Sparkles className="h-4 w-4" />
                Dashboard overview
              </div>
              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-foreground"
                style={{ fontFamily: getFontStack('Space Grotesk') }}
              >
                Launch a portfolio that feels curated, not templated.
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground max-w-xl">
                Shape your story, refine the visuals, and publish with confidence. Your editor, analytics,
                and brand controls are one click away.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full bg-foreground text-background px-5 py-2.5 text-sm font-medium shadow-lg hover:opacity-90 transition-opacity"
                >
                  Open editor
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard/analytics"
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-5 py-2.5 text-sm font-medium text-foreground hover:border-foreground transition-colors"
                >
                  View analytics
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Sections', value: '7', icon: LayoutDashboard },
                  { label: 'Themes', value: '5', icon: Palette },
                  { label: 'Projects', value: '3+', icon: FolderOpen },
                  { label: 'Docs', value: '2', icon: FileText },
                ].map((stat, index) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-border/70 bg-background/70 p-3 shadow-sm animate-fade-in"
                    style={{ animationDelay: `${index * 70}ms` }}
                  >
                    <stat.icon className="h-4 w-4 text-emerald-500 mb-2" />
                    <div className="text-lg font-semibold" style={{ fontFamily: getFontStack('Space Grotesk') }}>
                      {stat.value}
                    </div>
                    <div className="text-[11px] uppercase tracking-widest text-muted-foreground">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-border/70 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl p-6 shadow-2xl space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">Publishing status</p>
                  <p
                    className="text-2xl font-semibold"
                    style={{ fontFamily: getFontStack('Space Grotesk') }}
                  >
                    Ready to ship
                  </p>
                </div>
                <div className="rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 px-3 py-1 text-xs font-medium">
                  Live preview
                </div>
              </div>

              <div className="space-y-3">
                {[
                  'Profile polish in progress',
                  'Theme preset selected',
                  'Projects ready for publishing',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-sm">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                      <Check className="h-4 w-4" />
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-border/70 bg-background/80 p-4">
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">Next theme</div>
                  <div className="mt-2 text-sm font-semibold">Glass mode</div>
                </div>
                <div className="rounded-2xl border border-border/70 bg-background/80 p-4">
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">Next action</div>
                  <div className="mt-2 text-sm font-semibold">Publish portfolio</div>
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: 'Craft your story',
                description: 'Refine headlines, spotlight your wins, and keep your bio tight.',
                icon: Sparkles,
                href: '/dashboard',
                cta: 'Edit profile',
              },
              {
                title: 'Showcase work',
                description: 'Add new projects, links, and visuals to keep your portfolio fresh.',
                icon: FolderOpen,
                href: '/dashboard/projects',
                cta: 'Manage projects',
              },
              {
                title: 'Measure impact',
                description: 'Track views and clicks to see which sections resonate most.',
                icon: PieChart,
                href: '/dashboard/analytics',
                cta: 'Open analytics',
              },
            ].map((action, index) => (
              <div
                key={action.title}
                className="rounded-3xl border border-border/70 bg-background/70 p-6 shadow-sm animate-fade-in"
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <action.icon className="h-5 w-5 text-amber-500" />
                <h3
                  className="mt-4 text-lg font-semibold"
                  style={{ fontFamily: getFontStack('Space Grotesk') }}
                >
                  {action.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{action.description}</p>
                <Link
                  href={action.href}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-amber-500 transition-colors"
                >
                  {action.cta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-border/70 bg-background/80 p-6">
              <h2
                className="text-xl font-semibold"
                style={{ fontFamily: getFontStack('Space Grotesk') }}
              >
                Next milestones
              </h2>
              <div className="mt-6 space-y-4 text-sm">
                {[
                  'Upload a hero project image to level up the preview.',
                  'Switch to the Windows 95 theme for a retro twist.',
                  'Set a custom slug before you publish.',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                    <p className="text-muted-foreground">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-border/70 bg-background/80 p-6">
              <h2
                className="text-xl font-semibold"
                style={{ fontFamily: getFontStack('Space Grotesk') }}
              >
                Launch checklist
              </h2>
              <div className="mt-6 grid gap-3">
                {[
                  { label: 'Profile complete', status: 'done' },
                  { label: 'Theme selected', status: 'done' },
                  { label: 'Projects curated', status: 'pending' },
                  { label: 'Publish ready', status: 'pending' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/90 px-4 py-3 text-sm"
                  >
                    <span>{item.label}</span>
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                        item.status === 'done'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-300'
                      }`}
                    >
                      {item.status === 'done' ? 'Done' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
              <Link
                href="/dashboard"
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-emerald-500 transition-colors"
              >
                Jump into editor
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>

          <section className="rounded-3xl border border-border/70 bg-background/80 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Publish moment</p>
                <h2
                  className="text-2xl font-semibold"
                  style={{ fontFamily: getFontStack('Space Grotesk') }}
                >
                  Ready for the spotlight?
                </h2>
                <p className="text-sm text-muted-foreground mt-2 max-w-xl">
                  Launch when it feels right. Your portfolio can go live in seconds and you can keep
                  iterating after you publish.
                </p>
              </div>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 text-white px-5 py-2.5 text-sm font-medium shadow-lg hover:bg-emerald-400 transition-colors"
              >
                Publish now
                <Rocket className="h-4 w-4" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
