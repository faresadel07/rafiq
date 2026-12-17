import { memo, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Bus, Coffee, DoorOpen, FlaskConical, Footprints, GraduationCap, Landmark, LocateFixed, Minus, Moon, Navigation, Plus, Search, Trophy, X } from 'lucide-react'
import { courses, events, exams, DAY_NAMES, type Day, roomLabel } from '../data'
import { useStore } from '../store'
import { lecturesOn, fmt12, daysBetween, parseDate, shortDate } from '../lib/time'
import { campus, PLACES, placeById, routeTo, fromLatLon, onCampus, START, type CampusPlace, type PlaceKind, type Pt, type Route } from '../lib/campus'

const W = campus.w
const H = campus.h
const MAX_S = 4.5

const KIND: Record<PlaceKind, { color: string; label: string; Icon: typeof Bus; rank: number }> = {
  faculty: { color: '#a31e23', label: 'كلية', Icon: GraduationCap, rank: 2 },
  lab: { color: '#6d28d9', label: 'مختبر', Icon: FlaskConical, rank: 4 },
  service: { color: '#0e7490', label: 'خدمات', Icon: Landmark, rank: 3 },
  mosque: { color: '#15803d', label: 'مسجد', Icon: Moon, rank: 4 },
  food: { color: '#c2410c', label: 'أكل وقهوة', Icon: Coffee, rank: 6 },
  sport: { color: '#2563eb', label: 'رياضة', Icon: Trophy, rank: 5 },
  bus: { color: '#212331', label: 'مواقف الباصات', Icon: Bus, rank: 6 },
  gate: { color: '#57534e', label: 'بوابة', Icon: DoorOpen, rank: 5 },
}

type Filter = 'all' | 'study' | 'service' | 'food' | 'bus' | 'sport' | 'gate'
const FILTERS: [Filter, string, PlaceKind[]][] = [
  ['all', 'الكل', []],
  ['study', 'كليات ومختبرات', ['faculty', 'lab']],
  ['service', 'خدمات', ['service', 'mosque']],
  ['food', 'أكل وقهوة', ['food']],
  ['bus', 'باصات', ['bus']],
  ['sport', 'رياضة', ['sport']],
  ['gate', 'بوابات', ['gate']],
]

const poly = (p: Pt[]) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0]},${q[1]}`).join('') + 'Z'
const line = (p: Pt[]) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0]},${q[1]}`).join('')

function inside([x, y]: Pt, pts: Pt[]) {
  let c = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [x1, y1] = pts[i]
    const [x2, y2] = pts[j]
    if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) c = !c
  }
  return c
}

const buildingById = new Map(campus.buildings.map((b) => [b.id, b]))
const placeBuildings = new Set(PLACES.map((p) => p.b).filter((b): b is number => b !== null))

// The static base map. Drawn once; the canvas is moved and scaled with a CSS transform.
const BaseMap = memo(function BaseMap() {
  const areaFill: Record<string, string> = { green: 'var(--map-green)', pitch: 'var(--map-pitch)', parking: 'var(--map-parking)', carport: 'var(--map-parking)', water: 'var(--map-water)' }
  return (
    <>
      <defs>
        <clipPath id="campus-clip">
          <path d={poly(campus.boundary)} />
        </clipPath>
      </defs>
      <path d={poly(campus.boundary)} fill="var(--map-ground)" />
      <g clipPath="url(#campus-clip)">
      {campus.areas.map((a, i) => (
        <path key={i} d={poly(a.p)} fill={areaFill[a.t]} />
      ))}
      {campus.paths.filter((p) => p.t === 'road').map((p, i) => (
        <path key={`re${i}`} d={line(p.p)} fill="none" stroke="var(--map-road-edge)" strokeWidth={9.5} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {campus.paths.filter((p) => p.t === 'road').map((p, i) => (
        <path key={`r${i}`} d={line(p.p)} fill="none" stroke="var(--map-road)" strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {campus.paths.filter((p) => p.t === 'foot').map((p, i) => (
        <path key={`f${i}`} d={line(p.p)} fill="none" stroke="var(--map-path)" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {campus.paths.filter((p) => p.t === 'steps').map((p, i) => (
        <path key={`s${i}`} d={line(p.p)} fill="none" stroke="var(--map-path)" strokeWidth={3.2} strokeDasharray="1.2 1" />
      ))}
      {campus.paths.filter((p) => p.t === 'trees').map((p, i) => (
        <path key={`t${i}`} d={line(p.p)} fill="none" stroke="var(--map-tree)" strokeWidth={3.6} strokeLinecap="round" strokeDasharray="0 6.5" />
      ))}
      {campus.buildings.filter((b) => b.k !== 'roof').map((b) => (
        <path key={`sh${b.id}`} d={poly(b.p)} fill="#000" opacity={0.07} transform="translate(1.6 2.4)" />
      ))}
      {campus.buildings.map((b) => (
        <path
          key={b.id}
          d={poly(b.p)}
          fill={b.k === 'roof' ? 'var(--map-roof)' : placeBuildings.has(b.id) ? 'var(--map-building-named)' : 'var(--map-building)'}
          stroke="var(--map-building-edge)"
          strokeWidth={0.7}
          strokeLinejoin="round"
        />
      ))}
      </g>
      <path d={poly(campus.boundary)} fill="none" stroke="var(--map-fence)" strokeWidth={1.6} strokeDasharray="5 4" />
    </>
  )
})

interface View { x: number; y: number; s: number }

export default function MapScreen() {
  const { mapFocus, clearFocus, clock, showToast, tab } = useStore()
  const box = useRef<HTMLDivElement>(null)
  const [vp, setVp] = useState({ w: 0, h: 0 })
  const [view, setView] = useState<View>({ x: 0, y: 0, s: 0.35 })
  const [selected, setSelected] = useState<string | null>(null)
  const [label, setLabel] = useState<string | undefined>()
  const [route, setRoute] = useState<Route | null>(null)
  const [me, setMe] = useState<Pt | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [dragging, setDragging] = useState(false)
  const gesture = useRef<{ x: number; y: number; vx: number; vy: number; moved: boolean; id: number } | null>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ d: number; s: number } | null>(null)
  const fitted = useRef(false)

  const day = clock.getDay() as Day
  const todayPlaces = useMemo(() => new Set(lecturesOn(day).map((c) => c.place)), [day])
  const examPlaces = useMemo(() => new Set(exams.filter((e) => { const d = daysBetween(clock, parseDate(e.date)); return d >= 0 && d <= 7 }).map((e) => e.place)), [clock])

  const fitScale = (w: number, h: number) => Math.min(w / W, (h - 150) / H) * 0.98
  const minS = vp.w ? fitScale(vp.w, vp.h) : 0.3

  const clamp = (v: View): View => {
    const s = Math.min(MAX_S, Math.max(minS, v.s))
    return { s, x: Math.min(vp.w / 2, Math.max(vp.w / 2 - W * s, v.x)), y: Math.min(vp.h / 2, Math.max(vp.h / 2 - H * s, v.y)) }
  }

  // Centre a world rectangle inside the free area between the top controls and the bottom card.
  const fit = (x0: number, y0: number, x1: number, y1: number, maxS = 2.4, bottom = 300) => {
    const top = 120
    const availH = Math.max(120, vp.h - top - bottom)
    const s = Math.min(maxS, (vp.w - 48) / Math.max(1, x1 - x0), availH / Math.max(1, y1 - y0))
    const ns = Math.min(MAX_S, Math.max(minS, s))
    setView(clamp({ s: ns, x: vp.w / 2 - ((x0 + x1) / 2) * ns, y: top + availH / 2 - ((y0 + y1) / 2) * ns }))
  }

  const overviewFor = (w: number, h: number): View => {
    const s = fitScale(w, h)
    return { s, x: (w - W * s) / 2, y: 112 + (h - 112 - 70 - H * s) / 2 }
  }

  // Track the map size. On the first real size, show the whole campus.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth
      const h = el.clientHeight
      if (!w || !h) return
      setVp({ w, h })
      if (!fitted.current) {
        fitted.current = true
        setView(overviewFor(w, h))
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const showPlace = (id: string, lbl?: string, withRoute = true) => {
    const p = placeById(id)
    if (!p) return
    setSelected(id)
    setLabel(lbl)
    setSearching(false)
    setQuery('')
    const r = withRoute ? routeTo(id, me ?? undefined) : null
    setRoute(r)
    if (r) {
      const xs = r.path.map((q) => q[0])
      const ys = r.path.map((q) => q[1])
      fit(Math.min(...xs) - 30, Math.min(...ys) - 30, Math.max(...xs) + 30, Math.max(...ys) + 30)
    } else fit(p.x - 90, p.y - 90, p.x + 90, p.y + 90, 2.2)
  }

  // A place requested from another screen ("take me to the hall"). The request lives in the
  // shared store, so this effect is the bridge between the two screens.
  useEffect(() => {
    if (!mapFocus || !vp.w || tab !== 'map') return
    // oxlint-disable-next-line react/set-state-in-effect
    showPlace(mapFocus.place, mapFocus.label, true)
    clearFocus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapFocus, vp.w, tab])

  // ---------- gestures ----------
  const zoomAt = (s: number, cx = vp.w / 2, cy = vp.h / 2) =>
    setView((v) => {
      const ns = Math.min(MAX_S, Math.max(minS, s))
      const wx = (cx - v.x) / v.s
      const wy = (cy - v.y) / v.s
      return clamp({ s: ns, x: cx - wx * ns, y: cy - wy * ns })
    })

  const local = (e: { clientX: number; clientY: number }) => {
    const r = box.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const onDown = (e: RPointerEvent) => {
    const p = local(e)
    pointers.current.set(e.pointerId, p)
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), s: view.s }
    }
    gesture.current = { x: p.x, y: p.y, vx: view.x, vy: view.y, moved: false, id: e.pointerId }
  }
  const onMove = (e: RPointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return
    const p = local(e)
    pointers.current.set(e.pointerId, p)
    const g = gesture.current
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()]
      if (g) g.moved = true
      setDragging(true)
      zoomAt(pinch.current.s * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.d), (a.x + b.x) / 2, (a.y + b.y) / 2)
      return
    }
    if (!g || g.id !== e.pointerId) return
    const dx = p.x - g.x
    const dy = p.y - g.y
    if (!g.moved && Math.abs(dx) + Math.abs(dy) > 5) {
      g.moved = true
      setDragging(true)
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    }
    if (g.moved) setView(clamp({ s: view.s, x: g.vx + dx, y: g.vy + dy }))
  }
  const onUp = (e: RPointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
    const g = gesture.current
    if (pointers.current.size === 0) {
      setDragging(false)
      // A tap on the map (not on a pin) selects the building under the finger.
      if (g && !g.moved && !(e.target as HTMLElement).closest('[data-pin]')) {
        const p = local(e)
        tapWorld([(p.x - view.x) / view.s, (p.y - view.y) / view.s])
      }
      gesture.current = null
    }
  }

  const tapWorld = (pt: Pt) => {
    const hit = PLACES.find((p) => p.b !== null && inside(pt, buildingById.get(p.b)?.p ?? []))
    const near = hit ?? PLACES.reduce<CampusPlace | null>((best, p) => {
      const d = Math.hypot(p.x - pt[0], p.y - pt[1])
      return d < 22 && (!best || d < Math.hypot(best.x - pt[0], best.y - pt[1])) ? p : best
    }, null)
    if (near) {
      setSelected(near.id)
      setLabel(undefined)
      if (route) setRoute(null)
    } else if (!route) setSelected(null)
  }

  // ---------- my location ----------
  const locate = () => {
    const fallbackToGate = (msg: string) => {
      setMe(null)
      showToast(msg)
      fit(START.x - 120, START.y - 120, START.x + 120, START.y + 120, 2)
    }
    if (!window.isSecureContext || !navigator.geolocation) return fallbackToGate('الموقع الحقيقي بيشتغل بالنسخة المنشورة. هلأ بنبدأ من البوابة الرئيسية.')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pt = fromLatLon(pos.coords.latitude, pos.coords.longitude)
        if (!onCampus(pt)) return fallbackToGate('إنت مش داخل الحرم هلأ، فبنبدأ المسار من البوابة الرئيسية.')
        setMe(pt)
        fit(pt[0] - 110, pt[1] - 110, pt[0] + 110, pt[1] + 110, 2.4)
      },
      () => fallbackToGate('ما قدرنا نوصل لموقعك. بنبدأ من البوابة الرئيسية.'),
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  // ---------- derived ----------
  const sel = selected ? placeById(selected) ?? null : null
  const selToday = sel ? lecturesOn(day).filter((c) => c.place === sel.id) : []
  const selExams = sel ? exams.filter((e) => e.place === sel.id && daysBetween(clock, parseDate(e.date)) >= 0) : []
  const selEvents = sel ? events.filter((e) => e.place === sel.id && daysBetween(clock, parseDate(e.date)) >= 0) : []
  const kinds = FILTERS.find((f) => f[0] === filter)![2]
  const visible = (p: CampusPlace) => kinds.length === 0 || kinds.includes(p.kind) || p.id === selected

  // Pins and labels, laid out in screen space so text stays sharp at every zoom level.
  const pins = useMemo(() => {
    const showMinor = view.s >= 0.75 || kinds.length > 0
    const list = PLACES.filter(visible)
      .filter((p) => showMinor || KIND[p.kind].rank <= 3 || todayPlaces.has(p.id) || examPlaces.has(p.id) || p.id === selected)
      .map((p) => {
        const pri = p.id === selected ? 0 : todayPlaces.has(p.id) || examPlaces.has(p.id) ? 1 : KIND[p.kind].rank
        return { p, pri, sx: view.x + p.x * view.s, sy: view.y + p.y * view.s }
      })
      .sort((a, b) => a.pri - b.pri)
    // Drop pins that would sit on top of a more important pin, then place labels where they fit.
    const placed: { sx: number; sy: number }[] = []
    const spaced = list.filter((it) => {
      const clear = placed.every((q) => Math.hypot(q.sx - it.sx, q.sy - it.sy) > 24)
      if (clear || it.pri <= 1) placed.push(it)
      return clear || it.pri <= 1
    })
    const boxes: [number, number, number, number][] = []
    return spaced.map((it) => {
      const text = it.p.short
      const w = text.length * 6.4 + 12
      const r: [number, number, number, number] = [it.sx - w / 2, it.sy + 12, it.sx + w / 2, it.sy + 30]
      const free = boxes.every((b) => r[2] < b[0] || r[0] > b[2] || r[3] < b[1] || r[1] > b[3])
      const showLabel = (it.pri <= 1 || view.s >= 0.5) && free
      if (showLabel) boxes.push(r)
      return { ...it, showLabel }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, filter, selected, todayPlaces, examPlaces])

  const results = useMemo(() => {
    const q = query.trim()
    if (!q) {
      const today = lecturesOn(day).map((c) => ({ key: c.code, title: c.name, sub: `اليوم ${fmt12(c.start)} · ${placeById(c.place)?.short} · ${roomLabel(c.room)}`, place: c.place, label: roomLabel(c.room) }))
      const popular = ['food', 'mosque', 'clinic', 'reg', 'deanship', 'busAmman', 'busZarqa'].map((id) => {
        const p = placeById(id)!
        return { key: id, title: p.name, sub: KIND[p.kind].label, place: id, label: undefined as string | undefined }
      })
      return [...today, ...popular]
    }
    return [
      ...PLACES.filter((p) => p.name.includes(q) || p.short.includes(q)).map((p) => ({ key: p.id, title: p.name, sub: KIND[p.kind].label, place: p.id, label: undefined as string | undefined })),
      ...courses.filter((c) => c.name.includes(q) || c.room.includes(q)).map((c) => ({ key: c.code, title: c.name, sub: `${placeById(c.place)?.short} · ${roomLabel(c.room)}`, place: c.place, label: roomLabel(c.room) })),
      ...exams
        .filter((e) => e.room.includes(q) && daysBetween(clock, parseDate(e.date)) >= 0)
        .map((e) => ({ key: `x${e.course}${e.kind}`, title: `امتحان ${courses.find((c) => c.code === e.course)?.name}`, sub: `${e.room} · مقعد ${e.seat}`, place: e.place, label: e.room })),
      ...events.filter((e) => e.title.includes(q)).map((e) => ({ key: e.id, title: e.title, sub: e.room, place: e.place, label: e.room })),
    ]
  }, [query, day, clock])

  const scale = useMemo(() => {
    const opts = [10, 20, 25, 50, 100, 200, 250, 500]
    const m = opts.find((o) => o * view.s >= 56) ?? 500
    return { m, px: m * view.s }
  }, [view.s])

  const start: Pt = me ?? [START.x, START.y]
  const t = dragging ? 'none' : 'transform 0.5s cubic-bezier(.22,1,.36,1)'
  const k = 1 / view.s // keeps route and marker sizes constant on screen

  return (
    <div ref={box} className="relative h-full select-none overflow-hidden bg-[var(--map-outside)]">
      {/* gesture layer: canvas and pins */}
      <div
        className="absolute inset-0 touch-none"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onWheel={(e) => {
          const p = local(e)
          zoomAt(view.s * (e.deltaY < 0 ? 1.15 : 0.87), p.x, p.y)
        }}
      >
      {/* map canvas, in metres */}
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: H, transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`, transition: t, willChange: 'transform' }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ direction: 'ltr', display: 'block' }}>
          <BaseMap />
          {/* buildings with today's lectures and this week's exams */}
          {PLACES.filter((p) => p.b !== null && (todayPlaces.has(p.id) || examPlaces.has(p.id))).map((p) => (
            <path key={`h${p.id}`} d={poly(buildingById.get(p.b!)!.p)} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth={1.2 * Math.min(1.6, k)} strokeOpacity={0.55} />
          ))}
          {sel && sel.b !== null && <path d={poly(buildingById.get(sel.b)!.p)} fill="var(--accent)" fillOpacity={0.22} stroke="var(--accent)" strokeWidth={2.2 * Math.min(1.6, k)} />}
          {route && (
            <g>
              <path d={line(route.path)} fill="none" stroke="#fff" strokeOpacity={0.95} strokeWidth={10 * k} strokeLinecap="round" strokeLinejoin="round" />
              <motion.path
                key={route.path.length + '-' + route.metres}
                d={line(route.path)}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={6 * k}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.1, ease: 'easeInOut' }}
              />
            </g>
          )}
          {(me || route) && (
            <g transform={`translate(${start[0]} ${start[1]}) scale(${k})`}>
              {me && (
                <circle r="20" fill="#0a6cff" opacity="0.16">
                  <animate attributeName="r" values="12;26;12" dur="2.4s" repeatCount="indefinite" />
                </circle>
              )}
              <circle r="8" fill={me ? '#0a6cff' : 'var(--ink)'} stroke="#fff" strokeWidth="3" />
            </g>
          )}
        </svg>
      </div>

      {/* pins and labels */}
      <div className="pointer-events-none absolute inset-0">
        {pins.map(({ p, sx, sy, showLabel, pri }) => {
          const K = KIND[p.kind]
          const isSel = p.id === selected
          const hot = pri === 1
          return (
            <div key={p.id} className="absolute left-0 top-0" style={{ transform: `translate(${sx}px, ${sy}px)`, transition: t }}>
              <button
                data-pin
                onClick={() => {
                  if (gesture.current?.moved) return
                  setSelected(p.id)
                  setLabel(undefined)
                  setRoute(null)
                }}
                className="pointer-events-auto absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                aria-label={p.name}
              >
                <span
                  className={`flex items-center justify-center rounded-full text-white shadow-[0_1px_4px_rgba(0,0,0,0.3)] ring-2 ring-white transition-transform ${isSel ? 'h-9 w-9 scale-110' : 'h-[22px] w-[22px]'}`}
                  style={{ background: hot && !isSel ? 'var(--accent)' : K.color }}
                >
                  <K.Icon size={isSel ? 18 : 12} strokeWidth={2.4} />
                </span>
              </button>
              {showLabel && (
                <span
                  className={`absolute top-[12px] -translate-x-1/2 whitespace-nowrap rounded-md px-1 text-[11.5px] font-semibold leading-[18px] ${isSel ? 'text-accent' : 'text-label'}`}
                  style={{ textShadow: '0 0 3px var(--bg), 0 0 3px var(--bg), 0 0 2px var(--bg)' }}
                >
                  {p.short}
                  {hot && !isSel && <span className="ms-1 rounded-sm bg-accent px-1 text-[9.5px] text-white">{todayPlaces.has(p.id) ? 'اليوم' : 'امتحان'}</span>}
                </span>
              )}
            </div>
          )
        })}
      </div>
      </div>

      {/* top controls */}
      <div className="absolute inset-x-0 top-0 z-10 px-4 pt-2">
        <button onClick={() => setSearching(true)} className="glass flex h-11 w-full items-center gap-2 rounded-xl px-3 text-start text-[16px] text-label2 shadow-sm">
          <Search size={18} />
          وين بدك تروح؟ قاعة، كلية، مطعم...
        </button>
        <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1">
          {FILTERS.map(([f, l, ks]) => {
            const I = ks.length ? KIND[ks[0]].Icon : null
            return (
              <button key={f} onClick={() => setFilter(f)} className={`press flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold shadow-sm ${filter === f ? 'bg-accent text-white' : 'glass'}`}>
                {I && <I size={14} />}
                {l}
              </button>
            )
          })}
        </div>
      </div>

      {/* zoom and location */}
      <div className="glass absolute end-3 top-[112px] z-10 flex flex-col overflow-hidden rounded-xl shadow-sm">
        <button onClick={() => zoomAt(view.s * 1.35)} className="flex h-10 w-10 items-center justify-center border-b border-sep" aria-label="تكبير">
          <Plus size={18} />
        </button>
        <button onClick={() => zoomAt(view.s * 0.74)} className="flex h-10 w-10 items-center justify-center border-b border-sep" aria-label="تصغير">
          <Minus size={18} />
        </button>
        <button onClick={locate} className="flex h-10 w-10 items-center justify-center text-[#0a6cff]" aria-label="موقعي">
          <LocateFixed size={18} />
        </button>
      </div>

      {/* scale bar and attribution */}
      <div className={`pointer-events-none absolute start-3 z-10 flex flex-col items-start gap-1 transition-opacity ${sel ? 'opacity-0' : ''}`} style={{ bottom: 'calc(max(env(safe-area-inset-bottom), 10px) + 66px)' }}>
        <div className="flex flex-col items-start">
          <span className="num text-[10.5px] font-semibold text-label2">{scale.m} م</span>
          <span className="h-[5px] border-x-2 border-b-2 border-label2" style={{ width: scale.px }} />
        </div>
        <span className="text-[9.5px] text-label3" dir="ltr">© OpenStreetMap</span>
      </div>

      {/* place card */}
      <AnimatePresence>
        {sel && !searching && (
          <motion.div
            key={sel.id}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            style={{ bottom: 'calc(max(env(safe-area-inset-bottom), 10px) + 66px)' }}
            className="glass absolute inset-x-3 z-20 rounded-[24px] p-4 shadow-lg"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: KIND[sel.kind].color }}>
                {(() => {
                  const I = KIND[sel.kind].Icon
                  return <I size={22} />
                })()}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[18px] font-bold leading-tight">{label ?? sel.name}</div>
                <div className="text-[13px] text-label2">{label ? sel.name : KIND[sel.kind].label}</div>
              </div>
              <button
                onClick={() => {
                  setSelected(null)
                  setRoute(null)
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-fill2 text-label2"
                aria-label="إغلاق"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            </div>

            {(selToday.length > 0 || selExams.length > 0 || selEvents.length > 0) && (
              <div className="mt-3 space-y-1.5">
                {selToday.slice(0, 2).map((c) => (
                  <div key={c.code} className="flex items-center justify-between gap-2 rounded-xl bg-accent-soft px-3 py-2 text-[13px]">
                    <span className="truncate font-semibold">{c.name}</span>
                    <span className="num shrink-0 text-label2">اليوم {fmt12(c.start)} · {c.room}</span>
                  </div>
                ))}
                {selExams.slice(0, 1).map((e) => (
                  <div key={e.course + e.kind} className="flex items-center justify-between gap-2 rounded-xl bg-orange/12 px-3 py-2 text-[13px]">
                    <span className="truncate font-semibold">امتحان {courses.find((c) => c.code === e.course)?.name}</span>
                    <span className="num shrink-0 text-label2">{DAY_NAMES[parseDate(e.date).getDay()]} {shortDate(e.date)} · مقعد {e.seat}</span>
                  </div>
                ))}
                {selToday.length + selExams.length === 0 &&
                  selEvents.slice(0, 1).map((e) => (
                    <div key={e.id} className="flex items-center justify-between gap-2 rounded-xl bg-fill px-3 py-2 text-[13px]">
                      <span className="truncate font-semibold">{e.title}</span>
                      <span className="num shrink-0 text-label2">{shortDate(e.date)} · {fmt12(e.time)}</span>
                    </div>
                  ))}
              </div>
            )}

            {route ? (
              <div className="mt-3 flex items-center gap-2">
                <div className="flex flex-1 items-center gap-2 rounded-xl bg-accent-soft px-3 py-2.5 text-accent">
                  <Footprints size={18} />
                  <span className="num text-[15px] font-bold">{route.minutes} د مشي</span>
                  <span className="num truncate text-[12.5px] opacity-80">
                    · {route.metres} م من {me ? 'موقعك' : 'البوابة الرئيسية'}
                  </span>
                </div>
                <button onClick={() => setRoute(null)} className="press rounded-xl bg-fill2 px-4 py-2.5 text-[15px] font-semibold">
                  إنهاء
                </button>
              </div>
            ) : (
              <button onClick={() => showPlace(sel.id, label, true)} className="press mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 text-[16px] font-semibold text-white">
                <Navigation size={18} /> ابدأ المسار
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* search */}
      <AnimatePresence>
        {searching && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="no-scrollbar absolute inset-0 z-30 overflow-y-auto bg-bg pb-24">
            <div className="flex items-center gap-2 px-4 pt-2">
              <div className="flex h-11 flex-1 items-center gap-2 rounded-xl bg-fill2 px-3">
                <Search size={18} className="text-label2" />
                <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="قاعة، مبنى، مادة أو فعالية" className="flex-1 bg-transparent text-[16px] outline-none placeholder:text-label3" aria-label="بحث بالخريطة" />
              </div>
              <button
                onClick={() => {
                  setSearching(false)
                  setQuery('')
                }}
                className="text-[16px] text-accent"
              >
                إلغاء
              </button>
            </div>
            <div className="mt-3 px-5 text-[13px] font-semibold text-label2">{query ? 'النتائج' : 'محاضرات اليوم وأماكن بتحتاجها'}</div>
            <div className="mx-4 mt-2 overflow-hidden rounded-2xl bg-card">
              {results.length === 0 && <div className="p-6 text-center text-label2">ما لقينا إشي بهالاسم</div>}
              {results.map((r) => {
                const p = placeById(r.place)!
                const I = KIND[p.kind].Icon
                return (
                  <button key={r.key} onClick={() => showPlace(r.place, r.label, true)} className="flex w-full items-center gap-3 ps-4 text-start active:bg-fill">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white" style={{ background: KIND[p.kind].color }}>
                      <I size={16} />
                    </span>
                    <span className="flex-1 border-b border-sep py-3 pe-4">
                      <span className="block text-[16px]">{r.title}</span>
                      <span className="block text-[13px] text-label2">{r.sub}</span>
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="mx-6 mt-4 text-center text-[12px] leading-relaxed text-label3">
              المباني والممرات مرسومة من خريطة الحرم الحقيقية على OpenStreetMap. أرقام القاعات والطوابق تجريبية.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
