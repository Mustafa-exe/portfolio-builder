export const FONT_OPTIONS = ['Inter', 'Roboto', 'Outfit', 'Space Grotesk', 'DM Sans'] as const

export type FontOption = typeof FONT_OPTIONS[number]

const FONT_MAP: Record<FontOption, string> = {
  Inter: 'var(--font-inter)',
  Roboto: 'var(--font-roboto)',
  Outfit: 'var(--font-outfit)',
  'Space Grotesk': 'var(--font-space-grotesk)',
  'DM Sans': 'var(--font-dm-sans)',
}

export const getFontStack = (fontName: string) => {
  const mapped = FONT_MAP[fontName as FontOption] || fontName
  return `${mapped}, ui-sans-serif, system-ui, sans-serif`
}
