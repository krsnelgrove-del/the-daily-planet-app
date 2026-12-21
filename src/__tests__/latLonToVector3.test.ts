import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { latLonToVector3 } from '@/lib/geo/latLonToVector3'

const expectVec = (v: THREE.Vector3, x: number, y: number, z: number) => {
  expect(v.x).toBeCloseTo(x, 6)
  expect(v.y).toBeCloseTo(y, 6)
  expect(v.z).toBeCloseTo(z, 6)
}

describe('latLonToVector3', () => {
  it('puts 0°, 0° (Gulf of Guinea) on +X', () => {
    expectVec(latLonToVector3(0, 0, 1), 1, 0, 0)
  })

  it('puts the North Pole on +Y and the South Pole on -Y (three.js is Y-up)', () => {
    expectVec(latLonToVector3(90, 0, 1), 0, 1, 0)
    expectVec(latLonToVector3(-90, 0, 1), 0, -1, 0)
  })

  it('puts 90°E on -Z and 90°W on +Z', () => {
    expectVec(latLonToVector3(0, 90, 1), 0, 0, -1)
    expectVec(latLonToVector3(0, -90, 1), 0, 0, 1)
  })

  it('treats 180° and -180° as the same point', () => {
    const a = latLonToVector3(10, 180, 2)
    const b = latLonToVector3(10, -180, 2)
    expect(a.distanceTo(b)).toBeCloseTo(0, 6)
  })

  it('always returns a point at the given radius', () => {
    for (const [lat, lon] of [[40.7, -74], [-33.9, 151.2], [64.1, -21.9], [0, 0]]) {
      expect(latLonToVector3(lat, lon, 2.05).length()).toBeCloseTo(2.05, 6)
    }
  })

  it('writes into the target vector when one is given', () => {
    const target = new THREE.Vector3()
    const result = latLonToVector3(10, 20, 1, target)
    expect(result).toBe(target)
  })

  it("matches SphereGeometry's texture mapping, so markers line up with the day texture", () => {
    const geo = new THREE.SphereGeometry(1, 72, 36)
    const pos = geo.attributes.position
    const uv = geo.attributes.uv
    const out = new THREE.Vector3()
    const vertex = new THREE.Vector3()

    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i)
      const v = uv.getY(i)
      if (v <= 0.01 || v >= 0.99) continue // longitude is meaningless at the poles
      latLonToVector3(v * 180 - 90, u * 360 - 180, 1, out)
      vertex.fromBufferAttribute(pos, i)
      expect(out.distanceTo(vertex)).toBeLessThan(1e-6)
    }
    geo.dispose()
  })
})
