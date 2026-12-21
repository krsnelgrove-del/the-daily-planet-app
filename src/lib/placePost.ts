import "server-only";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import { geoArea, geoBounds, geoCentroid, geoContains } from "d3-geo";
import type { Feature, Polygon } from "geojson";
import isoCountries from "i18n-iso-countries";
import world from "world-atlas/countries-50m.json";

export type PostLocation = {
  lat: number; // degrees, -90 ..... 90
  lon: number; // degrees, -180 ..... 180
  precision: "country"; // room to add "city" | "exact" later
};

type CountryShape = {
  polygon: Feature<Polygon>;
  bounds: [[number, number], [number, number]];
  centroid: [number, number];
};

let index: Map<string, CountryShape> | null = null;

/**
 * Builds an ISO alpha-2 → country shape lookup once per server process.
 * world-atlas ids are ISO 3166-1 numeric codes ("840" = US).
 * For countries made of several polygons, keep the largest one, so
 * US posts land in the contiguous US rather than in Alaska or Hawaii.
 */
function getIndex(): Map<string, CountryShape> {
  if (index) return index;
  index = new Map();

  const topo = world as unknown as Topology<{ countries: GeometryCollection }>;
  const fc = feature(topo, topo.objects.countries);

  for (const f of fc.features) {
    if (f.id == null) continue;
    const alpha2 = isoCountries.numericToAlpha2(String(f.id));
    if (!alpha2) continue;

    const g = f.geometry;
    const rings =
      g.type === "Polygon" ? [g.coordinates] :
      g.type === "MultiPolygon" ? g.coordinates : [];

    let best: Feature<Polygon> | null = null;
    let bestArea = -1;
    for (const coordinates of rings) {
      const poly: Feature<Polygon> = {
        type: "Feature",
        properties: {},
        geometry: { type: "Polygon", coordinates },
      };
      const area = geoArea(poly);
      if (area > bestArea) { bestArea = area; best = poly; }
    }
    if (!best) continue;

    index.set(alpha2, {
      polygon: best,
      bounds: geoBounds(best),
      centroid: geoCentroid(best),
    });
  }
  return index;
}

// Seeded Ramdomly so a post always lands on the same spot on re-render
function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Picks a stable, pseudo-random point inside the first known country of a post.
 * Uses rejection sampling: random lon/lat inside the polygon's bounding box,
 * kept only if it falls inside the polygon (point-in-polygon in lat/lon space,
 * done spherically by d3-geo, so no three.js raycasting is needed).
 */
export function placePost(seed: string, countryCodes: string[] = []): PostLocation | null {
  const idx = getIndex();
  const code = countryCodes.map((c) => c.toUpperCase()).find((c) => idx.has(c));
  if (!code) return null;

  const shape = idx.get(code)!;
  const rand = mulberry32(fnv1a(seed));
  const [[west, south], [east, north]] = shape.bounds;
  // geoBounds returns west > east when the box crosses the antimeridian
  const width = east >= west ? east - west : east + 360 - west;

  for (let i = 0; i < 64; i++) {
    let lon = west + rand() * width;
    if (lon > 180) lon -= 360;
    const lat = south + rand() * (north - south);
    if (geoContains(shape.polygon, [lon, lat])) {
      return { lat, lon, precision: "country" };
    }
  }

  // Very thin or odd shapes: fall back to  centroid
  const [lon, lat] = shape.centroid;
  return { lat, lon, precision: "country" };
}