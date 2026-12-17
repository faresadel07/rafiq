import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { now } from './lib/time'

export type Tab = 'home' | 'schedule' | 'map' | 'services' | 'account'

export type Page =
  | { type: 'lecture'; code: string }
  | { type: 'service'; id: string }
  | { type: 'category'; id: string }
  | { type: 'event'; id: string }
  | { type: 'notifications' }
  | { type: 'allEvents' }

export interface MapFocus { place: string; label?: string }

export type RequestStatus = 'submitted' | 'review' | 'approved' | 'rejected'
export interface StudentRequest { ref: string; title: string; date: string; status: RequestStatus; note?: string }

interface Store {
  tab: Tab
  setTab: (t: Tab) => void
  stack: Page[]
  push: (p: Page) => void
  pop: () => void
  card: boolean
  setCard: (v: boolean) => void
  mapFocus: MapFocus | null
  goTo: (place: string, label?: string) => void
  clearFocus: () => void
  demo: boolean
  setDemo: (v: boolean) => void
  dark: boolean
  setDark: (v: boolean) => void
  clock: Date
  readAll: boolean
  setReadAll: (v: boolean) => void
  requests: StudentRequest[]
  addRequest: (title: string) => string
  toast: string | null
  showToast: (msg: string) => void
}

const Ctx = createContext<Store | null>(null)

const saved = <T,>(k: string, d: T): T => {
  try {
    const v = localStorage.getItem(k)
    return v === null ? d : (JSON.parse(v) as T)
  } catch {
    return d
  }
}

const SEED_REQUESTS: StudentRequest[] = [
  { ref: 'R-48211', title: 'عذر غياب عن محاضرة: أمن نظم المعلومات', date: '2026-12-09', status: 'review', note: 'عند رئيس القسم' },
  { ref: 'R-47102', title: 'طلب معادلة شهادة دولية: ICDL', date: '2026-11-18', status: 'approved', note: 'انعادلت مع مادة مهارات الحاسوب' },
]

export function StoreProvider({ children }: { children: ReactNode }) {
  const [tab, setTabRaw] = useState<Tab>('home')
  const [stack, setStack] = useState<Page[]>([])
  const [card, setCard] = useState(false)
  const [mapFocus, setMapFocus] = useState<MapFocus | null>(null)
  const [demo, setDemo] = useState<boolean>(() => saved('demo', true))
  const [dark, setDark] = useState<boolean>(() => saved('dark', false))
  const [readAll, setReadAll] = useState(false)
  const [requests, setRequests] = useState<StudentRequest[]>(SEED_REQUESTS)
  const [toast, setToast] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  // The clock re-reads time every 15 seconds; `demo` switches between the demo day and real time.
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 15000)
    return () => clearInterval(t)
  }, [])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const clock = useMemo(() => now(demo), [demo, tick])

  useEffect(() => localStorage.setItem('demo', JSON.stringify(demo)), [demo])
  useEffect(() => {
    localStorage.setItem('dark', JSON.stringify(dark))
    document.documentElement.classList.toggle('dark', dark)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0e0e11' : '#f6f5f1')
  }, [dark])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const addRequest = useCallback((title: string) => {
    const ref = `R-${Math.floor(48300 + Math.random() * 1600)}`
    const today = new Date()
    const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    setRequests((r) => [{ ref, title, date, status: 'submitted', note: 'وصل الطلب وبانتظار المراجعة' }, ...r])
    return ref
  }, [])

  const value: Store = {
    tab,
    setTab: (t) => {
      setStack([])
      setTabRaw(t)
    },
    stack,
    push: (p) => setStack((s) => [...s, p]),
    pop: () => setStack((s) => s.slice(0, -1)),
    card,
    setCard,
    mapFocus,
    goTo: (place, label) => {
      setMapFocus({ place, label })
      setStack([])
      setTabRaw('map')
    },
    clearFocus: () => setMapFocus(null),
    demo,
    setDemo,
    dark,
    setDark,
    clock,
    readAll,
    setReadAll,
    requests,
    addRequest,
    toast,
    showToast: setToast,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('StoreProvider missing')
  return v
}
