import * as fs from 'fs'
import * as path from 'path'

/**
 * Walk the src directory and collect all .ts/.tsx file contents.
 * Skip node_modules and __tests__ dirs.
 */
function getSourceFiles(dir: string): { file: string; content: string }[] {
  const results: { file: string; content: string }[] = []

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (['node_modules', '.next', '__tests__', '.git'].includes(entry.name)) continue
      results.push(...getSourceFiles(fullPath))
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push({ file: fullPath, content: fs.readFileSync(fullPath, 'utf-8') })
    }
  }
  return results
}

describe('Supabase removal verification', () => {
  const srcDir = path.resolve(__dirname, '..')
  const files = getSourceFiles(srcDir)

  it('should have found source files to check', () => {
    expect(files.length).toBeGreaterThan(0)
  })

  it('should have no imports from @supabase/* in any source file', () => {
    const hits = files.filter((f) => f.content.includes('@supabase'))
    expect(hits.map((h) => h.file)).toEqual([])
  })

  it('should not reference NEXT_PUBLIC_SUPABASE_ env vars', () => {
    const hits = files.filter((f) => f.content.includes('NEXT_PUBLIC_SUPABASE_'))
    expect(hits.map((h) => h.file)).toEqual([])
  })

  it('should have Firebase config file', () => {
    const configPath = path.resolve(srcDir, 'lib', 'firebase', 'config.ts')
    expect(fs.existsSync(configPath)).toBe(true)
  })

  it('should NOT have supabase utility directory', () => {
    const supabaseDir = path.resolve(srcDir, 'utils', 'supabase')
    expect(fs.existsSync(supabaseDir)).toBe(false)
  })
})
