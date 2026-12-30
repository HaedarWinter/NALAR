import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'

describe('design tokens', () => {
  it('defines reference palette tokens from design spec', async () => {
    const css = await readFile('src/app/globals.css', 'utf8')
    expect(css).toContain('--color-ink: #181A22')
    expect(css).toContain('--color-violet: #6351E2')
    expect(css).toContain('--color-leaf: #3F831B')
    expect(css).toContain('--color-amber: #F5C443')
  })
})
