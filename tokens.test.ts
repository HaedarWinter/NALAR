import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'

describe('design tokens', () => {
  it('defines ink token from design spec', async () => {
    const css = await readFile('src/app/globals.css', 'utf8')
    expect(css).toContain('--color-ink: #14201A')
  })
})
