'use client'

import { useState, useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '@/lib/firebase/config'
import { Plus, ExternalLink, Trash2, FolderOpen, Pencil, Eye } from 'lucide-react'

interface Project { id: string; title: string; description: string; link: string; image: string }

const MAX_IMAGE_BYTES = 2 * 1024 * 1024

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)

  useEffect(() => {
    if (!auth) return
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u) {
        const saved = localStorage.getItem(`portfolio_${u.uid}`)
        if (saved) {
          try {
            const parsed = JSON.parse(saved)
            setProjects(parsed.projects || [])
          } catch { /* ignore */ }
        }
      }
    })
    return () => unsub()
  }, [])

  const saveProjects = (updated: Project[]) => {
    setProjects(updated)
    if (!auth?.currentUser) return
    const saved = localStorage.getItem(`portfolio_${auth.currentUser.uid}`)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        parsed.projects = updated
        localStorage.setItem(`portfolio_${auth.currentUser.uid}`, JSON.stringify(parsed))
      } catch { /* ignore */ }
    }
  }

  const addProject = () => {
    const id = String(Date.now())
    const updated = [...projects, { id, title: '', description: '', link: '', image: '' }]
    saveProjects(updated)
    setEditingId(id)
  }

  const updateProject = (id: string, key: keyof Project, val: string) => {
    saveProjects(projects.map((p) => (p.id === id ? { ...p, [key]: val } : p)))
  }

  const removeProject = (id: string) => {
    saveProjects(projects.filter((p) => p.id !== id))
    if (editingId === id) setEditingId(null)
  }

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

  const handleProjectImageUpload = (id: string, file?: File) => {
    handleImageFile(file, (dataUrl) => updateProject(id, 'image', dataUrl))
  }

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground mt-1">{projects.length} project(s) in your portfolio</p>
        </div>
        <button onClick={addProject} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-all">
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </div>
      {imageError && <div className="text-xs text-destructive">{imageError}</div>}

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
            <FolderOpen className="w-8 h-8 text-muted-foreground/40" />
          </div>
          <h2 className="text-lg font-semibold mb-1">No projects yet</h2>
          <p className="text-sm text-muted-foreground mb-4">Add your first project to showcase your work</p>
          <button onClick={addProject} className="text-primary hover:underline text-sm font-medium">+ Add Project</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <div key={project.id} className="bg-card border border-border rounded-xl overflow-hidden group">
              {/* Image */}
              <div className="aspect-video bg-secondary relative">
                {project.image ? (
                  <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FolderOpen className="w-10 h-10 text-muted-foreground/20" />
                  </div>
                )}
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button onClick={() => setEditingId(editingId === project.id ? null : project.id)} className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors">
                    <Pencil className="w-4 h-4" />
                  </button>
                  {project.link && (
                    <a href={project.link} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  <button onClick={() => removeProject(project.id)} className="w-9 h-9 rounded-full bg-red-500/30 flex items-center justify-center text-white hover:bg-red-500/50 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Info / Edit */}
              <div className="p-4">
                {editingId === project.id ? (
                  <div className="space-y-2">
                    <input type="text" value={project.title} onChange={(e) => updateProject(project.id, 'title', e.target.value)} placeholder="Project name" className="w-full bg-transparent border-b border-border/50 focus:border-primary pb-1 outline-none text-sm font-medium" />
                    <input type="text" value={project.link} onChange={(e) => updateProject(project.id, 'link', e.target.value)} placeholder="https://…" className="w-full bg-transparent border-b border-border/50 focus:border-primary pb-1 outline-none text-xs text-primary" />
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-dashed border-border text-xs text-muted-foreground hover:text-foreground hover:border-foreground transition-colors cursor-pointer">
                        <input type="file" accept="image/*" className="sr-only" onChange={(e) => handleProjectImageUpload(project.id, e.target.files?.[0])} />
                        Upload image
                      </label>
                      {project.image && (
                        <button type="button" onClick={() => updateProject(project.id, 'image', '')} className="text-xs text-muted-foreground hover:text-destructive">
                          Remove
                        </button>
                      )}
                      <span className="text-[10px] text-muted-foreground">JPG/PNG, max 2MB</span>
                    </div>
                    <textarea value={project.description} onChange={(e) => updateProject(project.id, 'description', e.target.value)} placeholder="Description…" className="w-full bg-transparent text-xs text-muted-foreground outline-none resize-none h-16 border border-border/50 rounded-lg p-2 mt-1" />
                    <button onClick={() => setEditingId(null)} className="text-xs text-primary font-medium hover:underline">Done editing</button>
                  </div>
                ) : (
                  <>
                    <h3 className="font-semibold text-sm truncate">{project.title || 'Untitled Project'}</h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{project.description || 'No description'}</p>
                    {project.link && (
                      <a href={project.link} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline mt-2 inline-flex items-center gap-1">
                        <ExternalLink className="w-3 h-3" /> Visit
                      </a>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
