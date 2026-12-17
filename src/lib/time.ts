import { courses, DAY_NAMES, MONTHS, type Course, type Day } from '../data'

// Demo clock: Tuesday 15/12/2026 09:35, ticking in real time from when the app opened.
const DEMO_START = new Date(2026, 11, 15, 9, 35, 0).getTime()
const OPENED = Date.now()

export function now(demo: boolean): Date {
  return demo ? new Date(DEMO_START + (Date.now() - OPENED)) : new Date()
}

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

export const fmt12 = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')}`
}

export const ampm = (hhmm: string) => (toMin(hhmm) < 12 * 60 ? 'ص' : 'م')

export function lecturesOn(day: Day): Course[] {
  return courses.filter((c) => c.days.includes(day)).sort((a, b) => toMin(a.start) - toMin(b.start))
}

export type LectureState = 'done' | 'now' | 'next' | 'later'

export function dayState(d: Date) {
  const day = d.getDay() as Day
  const mins = d.getHours() * 60 + d.getMinutes()
  const list = lecturesOn(day)
  let nextFound = false
  const items = list.map((c) => {
    let state: LectureState
    if (mins >= toMin(c.end)) state = 'done'
    else if (mins >= toMin(c.start)) state = 'now'
    else if (!nextFound) {
      state = 'next'
      nextFound = true
    } else state = 'later'
    return { course: c, state }
  })
  return { day, mins, items }
}

// The lecture to show on the hero card: the one running now, otherwise the next today,
// otherwise the first lecture of the next teaching day.
export function upcoming(d: Date) {
  const { mins, items, day } = dayState(d)
  const cur = items.find((i) => i.state === 'now')
  if (cur) return { course: cur.course, inMin: 0, running: true, endsIn: toMin(cur.course.end) - mins, dayOffset: 0 }
  const nx = items.find((i) => i.state === 'next')
  if (nx) return { course: nx.course, inMin: toMin(nx.course.start) - mins, running: false, endsIn: 0, dayOffset: 0 }
  for (let k = 1; k <= 7; k++) {
    const dd = ((day + k) % 7) as Day
    const l = lecturesOn(dd)
    if (l.length) return { course: l[0], inMin: -1, running: false, endsIn: 0, dayOffset: k }
  }
  return null
}

export function inWords(min: number) {
  if (min < 1) return 'الآن'
  if (min < 60) return `بعد ${min} د`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `بعد ${h} س و${m} د` : `بعد ${h} س`
}

export const dateLong = (d: Date) => `${DAY_NAMES[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`

export const parseDate = (s: string) => {
  const [y, m, dd] = s.split('-').map(Number)
  return new Date(y, m - 1, dd)
}

export const daysBetween = (a: Date, b: Date) => {
  const A = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime()
  const B = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime()
  return Math.round((B - A) / 86400000)
}

export const dayLabel = (n: number) => (n === 0 ? 'اليوم' : n === 1 ? 'بكرا' : n === 2 ? 'بعد بكرا' : `بعد ${n} يوم`)

export const shortDate = (s: string) => {
  const d = parseDate(s)
  return `${d.getDate()}/${d.getMonth() + 1}`
}
