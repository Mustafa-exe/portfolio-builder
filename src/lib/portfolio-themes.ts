import type { FontOption } from './fonts'

export type PortfolioThemeId = 'aurora' | 'noir' | 'paper' | 'glass' | 'windows'

export interface PortfolioThemePreset {
  id: PortfolioThemeId
  label: string
  description: string
  defaultAccent: string
  defaultFont: FontOption
  defaultLayout: 'minimal' | 'bold'
}

export const PORTFOLIO_THEME_PRESETS: PortfolioThemePreset[] = [
  {
    id: 'aurora',
    label: 'Aurora',
    description: 'Luminous gradients and soft glass surfaces.',
    defaultAccent: '#5b7cfa',
    defaultFont: 'Outfit',
    defaultLayout: 'minimal',
  },
  {
    id: 'glass',
    label: 'Glass',
    description: 'Icy translucency with neon glow.',
    defaultAccent: '#38bdf8',
    defaultFont: 'Inter',
    defaultLayout: 'bold',
  },
  {
    id: 'noir',
    label: 'Noir',
    description: 'High-contrast, cinematic, and grid-lit.',
    defaultAccent: '#22d3ee',
    defaultFont: 'Space Grotesk',
    defaultLayout: 'bold',
  },
  {
    id: 'windows',
    label: 'Windows 95',
    description: 'Classic bevels and retro system grays.',
    defaultAccent: '#0057d8',
    defaultFont: 'Roboto',
    defaultLayout: 'minimal',
  },
  {
    id: 'paper',
    label: 'Paper',
    description: 'Editorial warmth with inked details.',
    defaultAccent: '#d97706',
    defaultFont: 'DM Sans',
    defaultLayout: 'minimal',
  },
]

export const getPortfolioThemePreset = (id?: string) =>
  PORTFOLIO_THEME_PRESETS.find((preset) => preset.id === id) || PORTFOLIO_THEME_PRESETS[0]
