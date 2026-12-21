import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

// ---- Fake MongoDB: find().sort().limit().toArray() ----
const mongo = vi.hoisted(() => {
  const state = { docs: [] as Record<string, unknown>[], fail: false }
  const toArray = vi.fn(async () => {
    if (state.fail) throw new Error('db down')
    return state.docs
  })
  const limit = vi.fn(() => ({ toArray }))
  const sort = vi.fn(() => ({ limit }))
  const find = vi.fn(() => ({ sort }))
  const collection = vi.fn(() => ({ find }))
  const db = vi.fn(() => ({ collection }))
  return { state, find, sort, limit, collection, db }
})

vi.mock('@/lib/mongodb', () => ({
  default: Promise.resolve({ db: mongo.db }),
}))

import { GET } from '../app/api/countries/[countryCode]/posts/route'

function call(code: string, query = '') {
  const req = new NextRequest(`http://localhost/api/countries/${code}/posts${query}`)
  return GET(req, { params: Promise.resolve({ countryCode: code }) })
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.spyOn(console, 'error').mockImplementation(() => {})
  mongo.state.fail = false
  mongo.state.docs = [
    { _id: 'a1', id: 'news-0001', title: 'Fed holds rates', country: ['US'] },
    { _id: 'a2', id: 'news-0002', title: 'Unknown place', country: ['XX'] },
  ]
})

describe('GET /api/countries/[countryCode]/posts', () => {
  it('rejects codes that are not two letters', async () => {
    for (const bad of ['USA', 'U', '12', 'U$']) {
      const res = await call(bad)
      expect(res.status, bad).toBe(400)
      expect(await res.json()).toEqual({ error: 'Invalid Country Code' })
    }
    expect(mongo.find).not.toHaveBeenCalled()
  })

  it('queries every post for ALL (any case)', async () => {
    const res = await call('all')
    expect(res.status).toBe(200)
    expect(mongo.find).toHaveBeenCalledWith({})
  })

  it('filters by an upper-cased country code', async () => {
    await call('us')
    expect(mongo.find).toHaveBeenCalledWith({ country: 'US' })
  })

  it('uses the right database and collection, newest first', async () => {
    await call('ALL')
    expect(mongo.db).toHaveBeenCalledWith('TDP-Posts-Database')
    expect(mongo.collection).toHaveBeenCalledWith('posts')
    expect(mongo.sort).toHaveBeenCalledWith({ published_at: -1 })
  })

  it('defaults the limit to 20, honours ?limit= and caps it at 100', async () => {
    await call('ALL')
    expect(mongo.limit).toHaveBeenLastCalledWith(20)
    await call('ALL', '?limit=5')
    expect(mongo.limit).toHaveBeenLastCalledWith(5)
    await call('ALL', '?limit=500')
    expect(mongo.limit).toHaveBeenLastCalledWith(100)
    await call('ALL', '?limit=abc')
    expect(mongo.limit).toHaveBeenLastCalledWith(20)
  })

  it('adds a location to each post, or null when the country is unknown', async () => {
    const body = await (await call('ALL')).json()
    expect(body).toHaveLength(2)
    expect(body[0].location).toMatchObject({ precision: 'country' })
    expect(typeof body[0].location.lat).toBe('number')
    expect(typeof body[0].location.lon).toBe('number')
    expect(body[1].location).toBeNull()
  })

  it('gives the same post the same location on every request', async () => {
    const first = await (await call('ALL')).json()
    const second = await (await call('ALL')).json()
    expect(first[0].location).toEqual(second[0].location)
  })

  it('keeps a location already stored on the document', async () => {
    const stored = { lat: 1, lon: 2, precision: 'country' }
    mongo.state.docs = [{ _id: 'a1', id: 'news-0001', country: ['US'], location: stored }]
    const body = await (await call('ALL')).json()
    expect(body[0].location).toEqual(stored)
  })

  it('copes with documents that have no country field', async () => {
    mongo.state.docs = [{ _id: 'a1', id: 'news-0001' }]
    const res = await call('ALL')
    expect(res.status).toBe(200)
    expect((await res.json())[0].location).toBeNull()
  })

  it('returns 500 when the database fails', async () => {
    mongo.state.fail = true
    const res = await call('ALL')
    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({ error: 'Failed to fetch posts' })
  })
})
