import { describe, it, expect } from 'vitest'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import { geoContains } from 'd3-geo'
import type { Feature, Geometry } from 'geojson'
import isoCountries from 'i18n-iso-countries'
import world from 'world-atlas/countries-50m.json'
import { placePost } from '@/lib/placePost'

// Full outlines (all pieces) for checking that a point really is inside the country
const topo = world as unknown as Topology<{ countries: GeometryCollection }>
const outlines = new Map<string, Feature<Geometry>>()
for (const f of feature(topo, topo.objects.countries).features) {
  const a2 = f.id != null ? isoCountries.numericToAlpha2(String(f.id)) : undefined
  if (a2) outlines.set(a2, f)
}

function isInside(code: string, lat: number, lon: number) {
  const outline = outlines.get(code)
  if (!outline) throw new Error(`No outline for ${code}`)
  return geoContains(outline, [lon, lat])
}

describe('placePost', () => {
  it('returns null when no country code is known', () => {
    expect(placePost('a', ['XX'])).toBeNull()
    expect(placePost('a', [])).toBeNull()
    expect(placePost('a')).toBeNull()
  })

  it('returns valid degrees with country precision', () => {
    const loc = placePost('news-0001', ['US'])!
    expect(loc.precision).toBe('country')
    expect(loc.lat).toBeGreaterThanOrEqual(-90)
    expect(loc.lat).toBeLessThanOrEqual(90)
    expect(loc.lon).toBeGreaterThanOrEqual(-180)
    expect(loc.lon).toBeLessThanOrEqual(180)
  })

  it('is deterministic for the same seed', () => {
    expect(placePost('news-0001', ['US'])).toEqual(placePost('news-0001', ['US']))
  })

  it('spreads different posts across the country', () => {
    const a = placePost('news-0001', ['US'])!
    const b = placePost('news-0002', ['US'])!
    expect(a).not.toEqual(b)
  })

  it('accepts lowercase country codes', () => {
    expect(placePost('news-0001', ['us'])).toEqual(placePost('news-0001', ['US']))
  })

  it('uses the first country it knows, skipping unknown codes', () => {
    const loc = placePost('x', ['XX', 'FR', 'DE'])!
    expect(isInside('FR', loc.lat, loc.lon)).toBe(true)
  })

  it.each(['US', 'GB', 'JP', 'BR', 'AU', 'IN', 'ZA', 'SG', 'RU', 'FJ', 'NZ', 'CL'])(
    'places %s posts inside that country',
    (code) => {
      for (let i = 0; i < 25; i++) {
        const loc = placePost(`post-${i}`, [code])!
        expect(loc, `post-${i}`).not.toBeNull()
        expect(isInside(code, loc.lat, loc.lon), `post-${i} at ${loc.lat},${loc.lon}`).toBe(true)
      }
    },
  )

  it('keeps US posts in the contiguous US (largest piece), not Alaska or Hawaii', () => {
    for (let i = 0; i < 50; i++) {
      const { lat, lon } = placePost(`us-${i}`, ['US'])!
      expect(lat).toBeGreaterThan(24)
      expect(lat).toBeLessThan(50)
      expect(lon).toBeGreaterThan(-125)
      expect(lon).toBeLessThan(-66)
    }
  })
})
