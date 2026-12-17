// Real Hashemite University campus geometry from OpenStreetMap (© OpenStreetMap contributors, ODbL).
// Units are metres in a local projection; x grows east, y grows south.
import raw from '../assets/campus.json'

export type Pt = [number, number]
export type PlaceKind = 'gate' | 'faculty' | 'lab' | 'service' | 'mosque' | 'food' | 'sport' | 'bus'

export interface CampusPlace {
  id: string
  name: string
  short: string
  kind: PlaceKind
  x: number
  y: number
  b: number | null // OSM building id, when the place sits in a mapped building
  node: number // nearest walkway node
}

interface CampusData {
  w: number
  h: number
  boundary: Pt[]
  buildings: { id: number; n: string | null; k: string; p: Pt[] }[]
  areas: { t: 'green' | 'parking' | 'pitch' | 'carport' | 'water'; p: Pt[]; n?: string | null }[]
  paths: { t: 'road' | 'foot' | 'steps' | 'trees'; p: Pt[] }[]
  nodes: Pt[]
  edges: [number, number, number][]
  places: CampusPlace[]
  proj: { lat0: number; lon0: number; kx: number; ky: number; minx: number; miny: number }
}

export const campus = raw as unknown as CampusData
export const PLACES = campus.places
export const placeById = (id: string) => PLACES.find((p) => p.id === id)
export const START = placeById('gate')!

// ---------- walking graph ----------
const adj: [number, number][][] = campus.nodes.map(() => [])
for (const [a, b, w] of campus.edges) {
  adj[a].push([b, w])
  adj[b].push([a, w])
}

// Binary heap Dijkstra; the graph has about 2,000 nodes so this runs in a few milliseconds.
function shortest(from: number, to: number): { path: Pt[]; metres: number } | null {
  const dist = new Float64Array(campus.nodes.length).fill(Infinity)
  const prev = new Int32Array(campus.nodes.length).fill(-1)
  const heap: [number, number][] = []
  const push = (d: number, n: number) => {
    heap.push([d, n])
    let i = heap.length - 1
    while (i > 0) {
      const p = (i - 1) >> 1
      if (heap[p][0] <= heap[i][0]) break
      ;[heap[p], heap[i]] = [heap[i], heap[p]]
      i = p
    }
  }
  const pop = () => {
    const top = heap[0]
    const last = heap.pop()!
    if (heap.length) {
      heap[0] = last
      let i = 0
      for (;;) {
        const l = 2 * i + 1
        const r = l + 1
        let m = i
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r
        if (m === i) break
        ;[heap[m], heap[i]] = [heap[i], heap[m]]
        i = m
      }
    }
    return top
  }
  dist[from] = 0
  push(0, from)
  while (heap.length) {
    const [d, u] = pop()
    if (d > dist[u]) continue
    if (u === to) break
    for (const [v, w] of adj[u]) {
      const nd = d + w
      if (nd < dist[v]) {
        dist[v] = nd
        prev[v] = u
        push(nd, v)
      }
    }
  }
  if (!isFinite(dist[to])) return null
  const path: Pt[] = []
  for (let n = to; n !== -1; n = prev[n]) path.push(campus.nodes[n])
  return { path: path.reverse(), metres: dist[to] }
}

export function nearestNode(x: number, y: number): number {
  let best = Infinity
  let bi = START.node
  campus.nodes.forEach(([nx, ny], i) => {
    if (!adj[i].length) return
    const d = (nx - x) ** 2 + (ny - y) ** 2
    if (d < best) {
      best = d
      bi = i
    }
  })
  return bi
}

export interface Route { path: Pt[]; metres: number; minutes: number }

// ---------- route smoothing ----------
const solid = campus.buildings.filter((b) => b.k !== 'roof')

function segmentsCross(a: Pt, b: Pt, c: Pt, d: Pt) {
  const o = (p: Pt, q: Pt, r: Pt) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0
}

function hitsBuilding(a: Pt, b: Pt) {
  const minX = Math.min(a[0], b[0])
  const maxX = Math.max(a[0], b[0])
  const minY = Math.min(a[1], b[1])
  const maxY = Math.max(a[1], b[1])
  return solid.some(({ p }) => {
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [x1, y1] = p[i]
      const [x2, y2] = p[j]
      if (Math.max(x1, x2) < minX || Math.min(x1, x2) > maxX || Math.max(y1, y2) < minY || Math.min(y1, y2) > maxY) continue
      if (segmentsCross(a, b, p[i], p[j])) return true
    }
    return false
  })
}

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])

// Straightens small zigzags in the mapped footpaths, but never across a building.
function smooth(path: Pt[]): Pt[] {
  const out: Pt[] = [path[0]]
  let i = 0
  while (i < path.length - 1) {
    let next = i + 1
    for (let j = Math.min(path.length - 1, i + 6); j > i + 1; j--) {
      let walked = 0
      for (let k = i; k < j; k++) walked += dist(path[k], path[k + 1])
      if (dist(path[i], path[j]) < walked * 0.9 && !hitsBuilding(path[i], path[j])) {
        next = j
        break
      }
    }
    out.push(path[next])
    i = next
  }
  return out
}

export function routeTo(placeId: string, from?: Pt): Route | null {
  const p = placeById(placeId)
  if (!p) return null
  const startNode = from ? nearestNode(from[0], from[1]) : START.node
  const r = shortest(startNode, p.node)
  if (!r) return null
  // Leave the walkway at the point closest to the destination, so the line never overshoots and doubles back.
  let cut = r.path.length - 1
  r.path.forEach((q, i) => {
    if (Math.hypot(q[0] - p.x, q[1] - p.y) < Math.hypot(r.path[cut][0] - p.x, r.path[cut][1] - p.y)) cut = i
  })
  const walk = smooth([from ?? [START.x, START.y], ...r.path.slice(0, cut + 1)])
  const path: Pt[] = [...walk, [p.x, p.y]]
  let metres = 0
  for (let i = 1; i < path.length; i++) metres += dist(path[i], path[i - 1])
  metres = Math.round(metres)
  return { path, metres, minutes: Math.max(1, Math.round(metres / 75)) } // about 4.5 km/h
}

// ---------- GPS ----------
export function fromLatLon(lat: number, lon: number): Pt {
  const { lat0, lon0, kx, ky, minx, miny } = campus.proj
  return [(lon - lon0) * kx - minx, -(lat - lat0) * ky - miny]
}

export function onCampus([x, y]: Pt): boolean {
  const poly = campus.boundary
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [x1, y1] = poly[i]
    const [x2, y2] = poly[j]
    if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) inside = !inside
  }
  return inside
}
