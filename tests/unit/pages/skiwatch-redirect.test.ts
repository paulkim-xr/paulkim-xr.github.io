import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// public/404.html runs for every path Pages doesn't have. Run its scripts
// against a fake location and record where it sends the visitor.
const html = readFileSync(resolve(__dirname, '../../../public/404.html'), 'utf8')
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1])

function redirectFor(url: string): string[] {
  const u = new URL(url)
  const replaced: string[] = []
  const location = {
    protocol: u.protocol,
    hostname: u.hostname,
    port: u.port,
    pathname: u.pathname,
    search: u.search,
    hash: u.hash,
    replace: (to: string) => replaced.push(to),
  }
  for (const code of scripts) new Function('window', code)({ location })
  return replaced
}

describe('404.html SkiWatch redirect', () => {
  it.each([
    ['https://paulkim-xr.github.io/SkiWatch', 'https://powder-nomad.github.io/SkiWatch/'],
    ['https://paulkim-xr.github.io/SkiWatch/', 'https://powder-nomad.github.io/SkiWatch/'],
    [
      'https://paulkim-xr.github.io/SkiWatch/webcams/yongpyong/yellow?lang=ko&x=1#top',
      'https://powder-nomad.github.io/SkiWatch/webcams/yongpyong/yellow?lang=ko&x=1#top',
    ],
    ['https://paulkim-xr.github.io/skiwatch/resorts/rusutsu', 'https://powder-nomad.github.io/SkiWatch/resorts/rusutsu'],
  ])('%s → %s', (from, to) => {
    expect(redirectFor(from)).toEqual([to])
  })

  it('leaves other paths to the SPA redirect', () => {
    expect(redirectFor('https://paulkim-xr.github.io/lab/room?a=1')).toEqual([
      'https://paulkim-xr.github.io/?/lab/room&a=1',
    ])
  })

  it('does not treat a longer name as SkiWatch', () => {
    expect(redirectFor('https://paulkim-xr.github.io/SkiWatchers')[0]).toContain('/?/SkiWatchers')
  })
})
