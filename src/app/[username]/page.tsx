'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Briefcase, Code, FolderOpen } from 'lucide-react'
import { recordPortfolioClick, recordPortfolioView, startPortfolioSession } from '@/lib/analytics'
import { getFontStack } from '@/lib/fonts'
import { getPortfolioThemePreset } from '@/lib/portfolio-themes'
import ThemeToggle from '@/components/theme-toggle'

interface PortfolioData {
  profile: { name: string; role: string; bio: string; avatarUrl: string }
  projects: { id: string; title: string; description: string; link: string; image: string }[]
  experience: { id: string; company: string; role: string; duration: string; description: string }[]
  skills: string[]
  theme: { preset?: string; accentColor: string; fontFamily: string; layout: string }
}

export default function PublicPortfolio() {
  const params = useParams()
  const username = params.username as string
  const [data, setData] = useState<PortfolioData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem(`published_${username}`)
    if (saved) {
      try { setData(JSON.parse(saved)) } catch { /* ignore */ }
    }
    setLoading(false)
  }, [username])

  useEffect(() => {
    if (!username) return
    recordPortfolioView(username)
    const endSession = startPortfolioSession(username)
    return () => endSession()
  }, [username])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" /></div>
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">404</h1>
          <p className="text-muted-foreground">Portfolio not found for <strong>/{username}</strong></p>
          <a href="/" className="text-primary hover:underline text-sm">← Back to home</a>
        </div>
      </div>
    )
  }

  const preset = getPortfolioThemePreset(data.theme?.preset)
  const accent = data.theme?.accentColor || preset.defaultAccent
  const font = data.theme?.fontFamily || preset.defaultFont
  const layout = data.theme?.layout || preset.defaultLayout
  const isBold = layout === 'bold'
  const projectCount = data.projects.length
  const experienceCount = data.experience.length
  const skillCount = data.skills.length

  return (
    <div className={`min-h-screen relative overflow-hidden portfolio-root portfolio-theme-${preset.id}`} style={{ fontFamily: getFontStack(font) }}>
      {preset.id === 'aurora' && (
        <>
          <div className="absolute -top-28 right-[-10%] h-72 w-72 rounded-full blur-3xl" style={{ backgroundColor: accent + '22' }} />
          <div className="absolute bottom-[-20%] left-[-10%] h-80 w-80 rounded-full blur-3xl" style={{ backgroundColor: accent + '18' }} />
        </>
      )}
      {preset.id === 'noir' && <div className="portfolio-grid" />}
      {preset.id === 'paper' && <div className="portfolio-paper" />}
      {preset.id === 'glass' && <div className="portfolio-glass" />}
      {preset.id === 'windows' && <div className="portfolio-windows-lines" />}

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 md:py-16 space-y-10 sm:space-y-14">

        {/* ── Hero ────────────────────────────────────────── */}
        <header className="rounded-3xl border portfolio-card backdrop-blur-xl p-6 sm:p-8 space-y-6 animate-slide-up">
          <nav className="flex items-center justify-between border-b portfolio-border pb-4" style={{ borderColor: accent + '30' }}>
            <span className="font-bold tracking-tighter text-xl sm:text-2xl">
              {data.profile.name.split(' ').map((n) => n[0]).join('.')}
            </span>
            <div className="flex items-center gap-4 sm:gap-8 text-sm font-medium">
              {data.projects.length > 0 && (
                <a
                  href="#work"
                  onClick={() => recordPortfolioClick(username, 'Projects Section')}
                  className="hidden sm:inline hover:opacity-70 transition-opacity"
                >
                  Work
                </a>
              )}
              {data.experience.length > 0 && (
                <a
                  href="#exp"
                  onClick={() => recordPortfolioClick(username, 'Experience Section')}
                  className="hidden sm:inline hover:opacity-70 transition-opacity"
                >
                  Experience
                </a>
              )}
              <a
                href="#contact"
                onClick={() => recordPortfolioClick(username, 'Contact Section')}
                style={{ backgroundColor: accent, color: '#fff' }}
                className="px-4 py-2 rounded-full text-sm font-medium hover:opacity-90 transition-all"
              >
                Contact
              </a>
              <ThemeToggle className="portfolio-border" />
            </div>
          </nav>

          <div className="pt-6 sm:pt-8 max-w-3xl">
            {data.profile.avatarUrl && (
              <img
                src={data.profile.avatarUrl}
                alt={data.profile.name}
                className="w-20 h-20 rounded-full object-cover mb-6 ring-4"
                style={{ ['--tw-ring-color' as string]: accent + '30' }}
              />
            )}
            <div className="inline-block px-3 py-1 rounded-full text-sm font-medium mb-6 border portfolio-pill backdrop-blur" style={{ borderColor: accent + '40', color: accent }}>
              {data.profile.role}
            </div>
            <h1 className={`font-bold tracking-tighter leading-[1.05] mb-6 ${isBold ? 'text-5xl sm:text-6xl md:text-8xl' : 'text-4xl sm:text-5xl md:text-7xl'}`}>
              {data.profile.name}
            </h1>
            <p className="text-lg sm:text-xl portfolio-muted leading-relaxed max-w-2xl">
              {data.profile.bio}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl border portfolio-panel backdrop-blur-md p-4">
              <div className="flex items-center gap-2 text-sm font-medium">
                <FolderOpen className="w-4 h-4" style={{ color: accent }} />
                Projects
              </div>
              <div className="text-2xl font-bold mt-2">{projectCount}</div>
              <div className="text-xs portfolio-muted">Featured work items</div>
            </div>
            <div className="rounded-2xl border portfolio-panel backdrop-blur-md p-4">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Briefcase className="w-4 h-4" style={{ color: accent }} />
                Experience
              </div>
              <div className="text-2xl font-bold mt-2">{experienceCount}</div>
              <div className="text-xs portfolio-muted">Roles and milestones</div>
            </div>
            <div className="rounded-2xl border portfolio-panel backdrop-blur-md p-4">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Code className="w-4 h-4" style={{ color: accent }} />
                Skills
              </div>
              <div className="text-2xl font-bold mt-2">{skillCount}</div>
              <div className="text-xs portfolio-muted">Tools I use daily</div>
            </div>
          </div>
        </header>

        {/* ── Projects — 3 cols desktop, 1 col mobile ─────── */}
        {data.projects.length > 0 && (
          <section id="work" className="rounded-3xl border portfolio-card backdrop-blur-xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: accent }}>
                Selected Work
              </h2>
              <span className="text-xs portfolio-muted">{projectCount} project(s)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {data.projects.map((project) => (
                <article key={project.id} className="group rounded-2xl border portfolio-panel backdrop-blur-md p-4">
                  <a
                    href={project.link || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => recordPortfolioClick(username, 'Projects Section')}
                    className="block"
                  >
                    <div className="rounded-2xl overflow-hidden border portfolio-panel aspect-[4/3] mb-4 transition-all duration-500 group-hover:shadow-xl" style={{ ['--tw-ring-color' as string]: accent }}>
                      {project.image ? (
                        <img src={project.image} alt={project.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FolderOpen className="w-12 h-12 portfolio-muted opacity-30" />
                        </div>
                      )}
                    </div>
                    <h3 className="text-lg font-bold tracking-tight mb-1 transition-colors" style={{ ['--hover-color' as string]: accent }}>
                      {project.title}
                    </h3>
                    <p className="text-sm portfolio-muted line-clamp-2">{project.description}</p>
                  </a>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ── Experience & Skills ─────────────────────────── */}
        {(data.experience.length > 0 || data.skills.length > 0) && (
          <section id="exp" className="grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-12 rounded-3xl border portfolio-card backdrop-blur-xl p-6 sm:p-8">
            {data.experience.length > 0 && (
              <div className="space-y-6">
                <h2 className="text-xl sm:text-2xl font-bold">Experience</h2>
                <div className="space-y-8">
                  {data.experience.map((job) => (
                    <div key={job.id} className="relative pl-6 before:absolute before:left-0 before:top-2.5 before:w-2 before:h-2 before:rounded-full" style={{ ['--dot-color' as string]: accent }}>
                      <div className="w-2 h-2 rounded-full absolute left-0 top-2.5" style={{ backgroundColor: accent }} />
                      <div className="text-sm font-medium mb-1" style={{ color: accent }}>{job.duration}</div>
                      <h3 className="font-bold">{job.role}</h3>
                      <div className="portfolio-muted">{job.company}</div>
                      {job.description && <p className="text-sm portfolio-muted mt-1">{job.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {data.skills.length > 0 && (
              <div className="space-y-6">
                <h2 className="text-xl sm:text-2xl font-bold">Tech Stack</h2>
                <div className="flex flex-wrap gap-2 sm:gap-3">
                  {data.skills.map((skill) => (
                    <span key={skill} className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border portfolio-pill text-sm font-medium transition-colors hover:border-current" style={{ borderColor: accent + '30' }}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ── Contact ─────────────────────────────────────── */}
        <section id="contact" className="rounded-3xl border portfolio-card backdrop-blur-xl p-6 sm:p-8 text-center space-y-6">
          <div className="text-sm font-bold uppercase tracking-widest" style={{ color: accent }}>Get In Touch</div>
          <h2 className={`font-bold tracking-tight ${isBold ? 'text-4xl sm:text-5xl md:text-7xl' : 'text-3xl sm:text-4xl md:text-5xl'}`}>
            Let&apos;s build something <span className="italic" style={{ color: accent }}>meaningful.</span>
          </h2>
          <div className="max-w-xl mx-auto pt-6">
            <form className="border portfolio-panel rounded-2xl p-6 sm:p-8 space-y-4 text-left backdrop-blur">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="text-xs font-medium uppercase tracking-wider portfolio-muted">Name</label><input type="text" className="w-full bg-transparent border-b portfolio-border py-2 outline-none focus:border-current transition-colors" style={{ ['--focus-color' as string]: accent }} placeholder="Jane Doe" /></div>
                <div><label className="text-xs font-medium uppercase tracking-wider portfolio-muted">Email</label><input type="email" className="w-full bg-transparent border-b portfolio-border py-2 outline-none focus:border-current transition-colors" placeholder="jane@example.com" /></div>
              </div>
              <div><label className="text-xs font-medium uppercase tracking-wider portfolio-muted">Message</label><textarea className="w-full bg-transparent border-b portfolio-border py-2 outline-none resize-y min-h-24 focus:border-current transition-colors" placeholder="Describe your goals…" /></div>
              <button
                type="button"
                onClick={() => recordPortfolioClick(username, 'Contact Section')}
                className="w-full py-3 rounded-xl font-bold text-white transition-all hover:opacity-90"
                style={{ backgroundColor: accent }}
              >
                Send Inquiry →
              </button>
            </form>
          </div>
        </section>

        <footer className="border-t portfolio-border pt-6 pb-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm portfolio-muted">
          <p>© {new Date().getFullYear()} {data.profile.name}</p>
          <p>Built with <span className="font-medium">PortfolioBuilder</span></p>
        </footer>
      </div>
    </div>
  )
}
